'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { getQuizSessionQuestions, submitAnswer, finishSession } from '@/app/actions/quiz';
import type { QuizQuestionForClient } from '@/lib/db-types';

export default function QuizPlay() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get('sessionId');

  const [questions, setQuestions] = useState<QuizQuestionForClient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [explanation, setExplanation] = useState<string>('');

  useEffect(() => {
    if (!sessionId) {
      setError('세션 정보가 없습니다.');
      setLoading(false);
      return;
    }
    getQuizSessionQuestions(sessionId).then((data) => {
      setLoading(false);
      if (!data?.length) {
        setError('문제를 불러올 수 없습니다.');
        return;
      }
      setQuestions(data);
    });
  }, [sessionId]);

  const handleAnswerSelect = async (index: number) => {
    if (selectedAnswer !== null || !questions.length) return;

    const q = questions[currentQuestion];
    setSelectedAnswer(index);

    const result = await submitAnswer(q.sessionItemId, index);
    if ('error' in result) {
      setError(result.error);
      return;
    }
    setIsCorrect(result.isCorrect);
    setExplanation(result.explanation);
    setTimeout(() => setShowExplanation(true), 300);
  };

  const handleNext = async () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion((i) => i + 1);
      setSelectedAnswer(null);
      setShowExplanation(false);
      setIsCorrect(null);
      setExplanation('');
    } else {
      if (sessionId) {
        await finishSession(sessionId);
        router.push(`/result?sessionId=${sessionId}`);
      }
    }
  };

  const totalQuestions = questions.length;
  const progress = totalQuestions > 0 ? ((currentQuestion + 1) / totalQuestions) * 100 : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-600">로딩 중...</div>
      </div>
    );
  }

  if (error || !questions.length) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-red-600">{error ?? '문제를 불러올 수 없습니다.'}</div>
      </div>
    );
  }

  const q = questions[currentQuestion];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex flex-col">
      <div className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-6 py-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-base font-semibold text-gray-900">
              {currentQuestion + 1} / {totalQuestions}
            </span>
            <span className="text-sm font-medium text-gray-500">
              {Math.round(progress)}% 완료
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-indigo-600 to-indigo-500 h-2.5 rounded-full transition-all duration-500 ease-out"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="max-w-3xl w-full space-y-6">
          <div className="bg-white rounded-3xl shadow-xl p-10 md:p-14 border border-gray-100">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 leading-[1.6] mb-12 tracking-tight">
              {q.prompt.split('_____').map((part, index, array) => (
                <span key={index}>
                  {part}
                  {index < array.length - 1 && (
                    <span className="inline-block relative mx-1">
                      <span className="text-indigo-600 font-extrabold">_____</span>
                      <span className="absolute bottom-0 left-0 right-0 h-1 bg-indigo-200 rounded-full"></span>
                    </span>
                  )}
                </span>
              ))}
            </h2>

            <div className="space-y-3">
              {q.options.map((option, index) => {
                const isSelected = selectedAnswer === index;
                const showResult = selectedAnswer !== null;
                const showAsCorrect = showResult && isCorrect !== null && isSelected && isCorrect;
                const showAsWrong = showResult && isSelected && !isCorrect;

                let buttonClass = 'w-full p-6 rounded-2xl border-2 text-left text-lg font-semibold transition-all duration-300 ease-out cursor-pointer ';
                if (!showResult) {
                  buttonClass += 'border-gray-200 bg-white hover:border-indigo-400 hover:bg-indigo-50 hover:shadow-md text-gray-900 active:scale-[0.98]';
                } else if (showAsCorrect) {
                  buttonClass += 'border-green-500 bg-gradient-to-r from-green-50 to-green-100 text-green-900 shadow-lg shadow-green-100 scale-[1.02]';
                } else if (showAsWrong) {
                  buttonClass += 'border-red-500 bg-gradient-to-r from-red-50 to-red-100 text-red-900 shadow-md scale-[0.98]';
                } else {
                  buttonClass += 'border-gray-200 bg-gray-50 text-gray-400 opacity-60';
                }

                return (
                  <button
                    key={index}
                    onClick={() => handleAnswerSelect(index)}
                    disabled={selectedAnswer !== null}
                    className={buttonClass}
                  >
                    <div className="flex items-center justify-between">
                      <span className="tracking-wide">{option}</span>
                      {showResult && showAsCorrect && (
                        <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                          <i className="ri-check-line text-xl text-white"></i>
                        </div>
                      )}
                      {showResult && showAsWrong && (
                        <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center">
                          <i className="ri-close-line text-xl text-white"></i>
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {showExplanation && (
            <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100 animate-slideUp">
              <div className="flex items-start gap-5">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md ${
                  isCorrect ? 'bg-gradient-to-br from-green-500 to-green-600' : 'bg-gradient-to-br from-red-500 to-red-600'
                }`}>
                  <i className={`text-2xl text-white ${isCorrect ? 'ri-check-line' : 'ri-close-line'}`}></i>
                </div>
                <div className={`flex-1 border-l-4 pl-5 ${isCorrect ? 'border-green-500' : 'border-red-500'}`}>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">
                    {isCorrect ? '정답입니다!' : '아쉽네요!'}
                  </h3>
                  <p className="text-gray-700 leading-relaxed text-base">
                    {explanation}
                  </p>
                </div>
              </div>
            </div>
          )}

          <button
            onClick={handleNext}
            disabled={selectedAnswer === null}
            className={`w-full py-6 rounded-2xl text-xl font-bold transition-all duration-300 whitespace-nowrap shadow-lg ${
              selectedAnswer === null
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed shadow-none'
                : 'bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white hover:shadow-2xl hover:shadow-indigo-200 active:scale-[0.98] cursor-pointer'
            }`}
          >
            {currentQuestion < totalQuestions - 1 ? '다음 문제' : '결과 보기'}
          </button>
        </div>
      </div>
    </div>
  );
}
