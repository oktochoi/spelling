'use client';

import { useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { getSessionResult } from '@/app/actions/quiz';

export default function ResultPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get('sessionId');

  const [total, setTotal] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [score, setScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setError('세션 정보가 없습니다.');
      setLoading(false);
      return;
    }
    getSessionResult(sessionId).then((data) => {
      setLoading(false);
      if (!data) {
        setError('결과를 불러올 수 없습니다.');
        return;
      }
      setTotal(data.total);
      setCorrect(data.correct);
      setScore(data.score);
    });
  }, [sessionId]);

  const getFeedback = (s: number) => {
    if (s >= 90) return { message: '완벽합니다!', emoji: '🎉', color: 'text-green-600' };
    if (s >= 80) return { message: '상위권에 가깝습니다', emoji: '🌟', color: 'text-blue-600' };
    if (s >= 70) return { message: '좋은 출발입니다', emoji: '👍', color: 'text-indigo-600' };
    if (s >= 60) return { message: '조금만 더 노력해보세요', emoji: '💪', color: 'text-orange-600' };
    return { message: '다시 도전해보세요', emoji: '📚', color: 'text-gray-600' };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">로딩 중...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-red-600">{error}</div>
      </div>
    );
  }

  const feedback = getFeedback(score);
  const average = 72;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center px-6 py-20">
      <div className="max-w-2xl w-full">
        <div className="flex justify-center mb-8">
          <Image 
            src="https://public.readdy.ai/ai/img_res/17bdd9b0-54ae-428a-8c45-4d6a1b8c600b.png"
            alt="맞춤법 퀴즈"
            width={80}
            height={80}
            className="object-contain"
          />
        </div>

        <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12 text-center space-y-8">
          <div>
            <div className="text-6xl mb-4">{feedback.emoji}</div>
            <h1 className={`text-7xl md:text-8xl font-bold mb-4 ${feedback.color}`}>
              {score}%
            </h1>
            <p className="text-2xl font-semibold text-gray-700">
              {feedback.message}
            </p>
          </div>

          <div className="bg-gray-50 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-600">총 문제 수</span>
              <span className="text-xl font-bold text-gray-900">{total}문제</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">맞은 개수</span>
              <span className="text-xl font-bold text-green-600">{correct}개</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-gray-600">틀린 개수</span>
              <span className="text-xl font-bold text-red-600">{total - correct}개</span>
            </div>
            <div className="border-t border-gray-200 pt-4 mt-4">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">평균 점수</span>
                <span className="text-xl font-bold text-gray-900">{average}%</span>
              </div>
              <div className="mt-3">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-gray-500">당신</span>
                  <span className="text-gray-500">평균</span>
                </div>
                <div className="relative h-3 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="absolute h-full bg-indigo-600 rounded-full transition-all duration-500"
                    style={{ width: `${(score / 100) * 100}%` }}
                  ></div>
                  <div
                    className="absolute h-full w-1 bg-gray-400"
                    style={{ left: `${average}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4">
            <button
              onClick={() => router.push('/question-selection')}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-xl font-semibold py-5 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 whitespace-nowrap cursor-pointer"
            >
              다시 도전
            </button>
            <button
              onClick={() => router.push('/')}
              className="w-full bg-white hover:bg-gray-50 text-gray-700 text-xl font-semibold py-5 rounded-2xl border-2 border-gray-200 transition-all duration-200 whitespace-nowrap cursor-pointer"
            >
              홈으로
            </button>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-gray-500 text-sm">
            더 많은 문제로 실력을 향상시켜보세요
          </p>
        </div>
      </div>
    </div>
  );
}
