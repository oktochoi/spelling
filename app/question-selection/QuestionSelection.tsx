'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { createQuizSession } from '@/app/actions/quiz';

const questionOptions = [
  { count: 20, time: '약 3분', recommended: true },
  { count: 30, time: '약 5분', recommended: false },
  { count: 40, time: '약 7분', recommended: false },
  { count: 50, time: '약 10분', recommended: false },
];

export default function QuestionSelection() {
  const [selectedCount, setSelectedCount] = useState<number>(20);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleStart = async () => {
    setError(null);
    setLoading(true);
    const result = await createQuizSession(selectedCount);
    setLoading(false);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    router.push(`/quiz?sessionId=${result.sessionId}`);
  };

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

        <div className="bg-white rounded-3xl shadow-xl p-8 md:p-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-3">
            몇 문제를 풀어볼까요?
          </h2>
          <p className="text-gray-500 text-center mb-10">
            원하는 문제 수를 선택해주세요
          </p>

          <div className="space-y-4 mb-10">
            {questionOptions.map((option) => (
              <button
                key={option.count}
                onClick={() => setSelectedCount(option.count)}
                className={`w-full p-6 rounded-2xl border-2 transition-all duration-200 cursor-pointer ${
                  selectedCount === option.count
                    ? 'border-indigo-600 bg-indigo-50'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                        selectedCount === option.count
                          ? 'border-indigo-600'
                          : 'border-gray-300'
                      }`}
                    >
                      {selectedCount === option.count && (
                        <div className="w-3 h-3 rounded-full bg-indigo-600"></div>
                      )}
                    </div>
                    <div className="text-left">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl font-bold text-gray-900">
                          {option.count}문제
                        </span>
                        {option.recommended && (
                          <span className="text-xs font-semibold text-indigo-600 bg-indigo-100 px-2 py-1 rounded-full">
                            추천
                          </span>
                        )}
                      </div>
                      <span className="text-sm text-gray-500">{option.time}</span>
                    </div>
                  </div>
                  <i className={`ri-arrow-right-line text-2xl ${
                    selectedCount === option.count ? 'text-indigo-600' : 'text-gray-400'
                  }`}></i>
                </div>
              </button>
            ))}
          </div>

          {error && (
            <p className="text-red-600 text-sm mb-4">{error}</p>
          )}
          <button
            onClick={handleStart}
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white text-xl font-semibold py-5 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 whitespace-nowrap cursor-pointer"
          >
            {loading ? '준비 중...' : '시작하기'}
          </button>
        </div>
      </div>
    </div>
  );
}
