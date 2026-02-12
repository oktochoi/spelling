'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function Hero() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-6 py-20">
      <div className="max-w-2xl w-full text-center space-y-8">
        <div className="flex justify-center mb-12">
          <Image 
            src="https://public.readdy.ai/ai/img_res/17bdd9b0-54ae-428a-8c45-4d6a1b8c600b.png"
            alt="맞춤법 퀴즈"
            width={120}
            height={120}
            className="object-contain"
          />
        </div>

        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
          당신의 맞춤법 실력은<br />몇 퍼센트인가요?
        </h1>

        <p className="text-lg md:text-xl text-gray-600 max-w-xl mx-auto">
          랜덤으로 선택된 문제를 통해<br />
          당신의 한국어 맞춤법 실력을 정확하게 측정해보세요
        </p>

        <div className="pt-8">
          <Link 
            href="/question-selection"
            className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white text-xl font-semibold px-12 py-5 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 whitespace-nowrap cursor-pointer"
          >
            테스트 시작
          </Link>
        </div>
      </div>
    </div>
  );
}
