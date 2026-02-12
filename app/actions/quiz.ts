'use server';

import { supabaseServer } from '@/lib/supabase/server';
import type {
  QuizQuestionForClient,
  SubmitAnswerResult,
  SessionResult,
} from '@/lib/db-types';

export async function createQuizSession(
  questionCount: number
): Promise<{ sessionId: string } | { error: string }> {
  const { data: session, error: sessionError } = await supabaseServer
    .from('quiz_sessions')
    .insert({
      user_id: null,
      anon_id: null,
      question_count: questionCount,
    })
    .select('id')
    .single();

  if (sessionError || !session) {
    return { error: sessionError?.message ?? 'Failed to create session' };
  }

  const sessionId = session.id;

  // Select items: is_active, prefer lower total_attempts, then random
  const { data: items, error: itemsError } = await supabaseServer
    .from('quiz_items')
    .select(`
      id
    `)
    .eq('is_active', true);

  if (itemsError || !items?.length) {
    return { error: itemsError?.message ?? 'No questions available' };
  }

  const itemIds = items.map((r) => r.id);

  const { data: stats } = await supabaseServer
    .from('quiz_item_stats')
    .select('item_id, total_attempts')
    .in('item_id', itemIds);

  const byAttempts = new Map<string, number>();
  stats?.forEach((s) => byAttempts.set(s.item_id, s.total_attempts));

  const withAttempts = itemIds.map((id) => ({
    id,
    total_attempts: byAttempts.get(id) ?? 0,
  }));
  withAttempts.sort((a, b) => a.total_attempts - b.total_attempts);

  const shuffled = [...withAttempts];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const selected = shuffled.slice(0, Math.min(questionCount, shuffled.length));
  if (selected.length === 0) {
    return { error: 'No questions available' };
  }

  const rows = selected.map(({ id: item_id }) => ({
    session_id: sessionId,
    item_id,
  }));

  const { error: insertError } = await supabaseServer
    .from('quiz_session_items')
    .insert(rows);

  if (insertError) {
    return { error: insertError.message };
  }

  return { sessionId };
}

export async function getQuizSessionQuestions(
  sessionId: string
): Promise<QuizQuestionForClient[] | null> {
  const { data: sessionItems, error: siError } = await supabaseServer
    .from('quiz_session_items')
    .select(`
      id,
      item_id,
      quiz_items (
        prompt,
        choice_1,
        choice_2,
        choice_3,
        choice_4
      )
    `)
    .eq('session_id', sessionId)
    .order('id', { ascending: true });

  if (siError || !sessionItems?.length) return null;

  type Row = {
    id: string;
    item_id: string;
    quiz_items: { prompt: string; choice_1: string; choice_2: string; choice_3: string; choice_4: string } | { prompt: string; choice_1: string; choice_2: string; choice_3: string; choice_4: string }[] | null;
  };

  const rows = sessionItems as unknown as Row[];

  return rows.map((row, orderIndex) => {
    const q = Array.isArray(row.quiz_items) ? row.quiz_items[0] : row.quiz_items;
    if (!q) throw new Error('Missing quiz_items join');
    return {
      sessionItemId: row.id,
      itemId: row.item_id,
      prompt: q.prompt,
      options: [q.choice_1, q.choice_2, q.choice_3, q.choice_4],
      orderIndex,
    };
  });
}

export async function submitAnswer(
  sessionItemId: string,
  selectedIndex: number
): Promise<SubmitAnswerResult | { error: string }> {
  const { data: sessionItem, error: fetchError } = await supabaseServer
    .from('quiz_session_items')
    .select('id, session_id, item_id')
    .eq('id', sessionItemId)
    .single();

  if (fetchError || !sessionItem) {
    return { error: fetchError?.message ?? 'Session item not found' };
  }

  const { data: item, error: itemError } = await supabaseServer
    .from('quiz_items')
    .select('correct_index, explanation')
    .eq('id', sessionItem.item_id)
    .single();

  if (itemError || !item) {
    return { error: itemError?.message ?? 'Question not found' };
  }

  const isCorrect = item.correct_index === selectedIndex;

  await supabaseServer
    .from('quiz_session_items')
    .update({
      selected_index: selectedIndex,
      is_correct: isCorrect,
      answered_at: new Date().toISOString(),
    })
    .eq('id', sessionItemId);

  const { data: existing } = await supabaseServer
    .from('quiz_item_stats')
    .select('total_attempts, correct_attempts')
    .eq('item_id', sessionItem.item_id)
    .single();

  const total_attempts = (existing?.total_attempts ?? 0) + 1;
  const correct_attempts = (existing?.correct_attempts ?? 0) + (isCorrect ? 1 : 0);
  const difficulty = Math.round(100 - (correct_attempts / total_attempts) * 100);

  await supabaseServer.from('quiz_item_stats').upsert(
    {
      item_id: sessionItem.item_id,
      total_attempts,
      correct_attempts,
      difficulty,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'item_id' }
  );

  return {
    isCorrect,
    explanation: item.explanation,
  };
}

export async function finishSession(
  sessionId: string
): Promise<{ ok: boolean } | { error: string }> {
  const { error } = await supabaseServer
    .from('quiz_sessions')
    .update({ finished_at: new Date().toISOString() })
    .eq('id', sessionId);

  if (error) return { error: error.message };
  return { ok: true };
}

export async function getSessionResult(
  sessionId: string
): Promise<SessionResult | null> {
  const { data: session, error: sessionError } = await supabaseServer
    .from('quiz_sessions')
    .select('id, question_count, finished_at')
    .eq('id', sessionId)
    .single();

  if (sessionError || !session) return null;

  const { count, error: countError } = await supabaseServer
    .from('quiz_session_items')
    .select('*', { count: 'exact', head: true })
    .eq('session_id', sessionId)
    .eq('is_correct', true);

  if (countError) return null;

  const correct = count ?? 0;
  const total = session.question_count;
  const score = total > 0 ? Math.round((correct / total) * 100) : 0;

  let finishedAt = session.finished_at;
  if (!finishedAt) {
    await supabaseServer
      .from('quiz_sessions')
      .update({ finished_at: new Date().toISOString() })
      .eq('id', sessionId);
    finishedAt = new Date().toISOString();
  }

  return {
    sessionId: session.id,
    total,
    correct,
    score,
    finishedAt,
  };
}
