import { Suspense } from 'react';
import QuizPlay from './QuizPlay';

export default function QuizPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-gray-600">로딩 중...</div>
    </div>}>
      <QuizPlay />
    </Suspense>
  );
}
