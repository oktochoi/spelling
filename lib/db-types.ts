export interface QuizItemRow {
  id: string;
  type: string;
  subtype: string;
  category: string;
  difficulty_seed: number;
  prompt: string;
  choice_1: string;
  choice_2: string;
  choice_3: string;
  choice_4: string;
  correct_index: number;
  explanation: string;
  is_active: boolean;
  created_at: string;
}

export interface QuizSessionRow {
  id: string;
  user_id: string | null;
  anon_id: string | null;
  question_count: number;
  started_at: string;
  finished_at: string | null;
}

export interface QuizSessionItemRow {
  id: string;
  session_id: string;
  item_id: string;
  selected_index: number | null;
  is_correct: boolean | null;
  answered_at: string | null;
}

export interface QuizItemStatsRow {
  item_id: string;
  total_attempts: number;
  correct_attempts: number;
  difficulty: number;
  updated_at: string;
}

/** Client-safe: no correct_index */
export interface QuizQuestionForClient {
  sessionItemId: string;
  itemId: string;
  prompt: string;
  options: [string, string, string, string];
  orderIndex: number;
}

export interface SubmitAnswerResult {
  isCorrect: boolean;
  explanation: string;
}

export interface SessionResult {
  sessionId: string;
  total: number;
  correct: number;
  score: number;
  finishedAt: string | null;
}
