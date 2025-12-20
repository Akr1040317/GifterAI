'use client';

import { useEffect, useState } from 'react';
import { Occasion } from '@/lib/types/onboarding';

interface LoadingProgressProps {
  occasion: Occasion;
  progress: number; // 0-100
}

interface LoadingStage {
  emoji: string;
  message: string;
  progress: number; // 0-100 when this stage is active
}

const occasionStages: Record<Occasion, LoadingStage[]> = {
  christmas: [
    { emoji: '🎁', message: 'Making your wish list...', progress: 20 },
    { emoji: '🎅', message: 'Asking Santa for help...', progress: 40 },
    { emoji: '🧑‍🎄', message: 'Elves collecting gifts...', progress: 60 },
    { emoji: '🎄', message: 'Wrapping perfect presents...', progress: 80 },
    { emoji: '✨', message: 'Almost ready! Final touches...', progress: 100 },
  ],
  birthday: [
    { emoji: '🎂', message: 'Baking the perfect cake...', progress: 20 },
    { emoji: '🎈', message: 'Blowing up balloons...', progress: 40 },
    { emoji: '🎁', message: 'Finding the best gifts...', progress: 60 },
    { emoji: '🎉', message: 'Adding special touches...', progress: 80 },
    { emoji: '🌟', message: 'Making it extra special!', progress: 100 },
  ],
  anniversary: [
    { emoji: '💕', message: 'Celebrating your love...', progress: 20 },
    { emoji: '🌹', message: 'Finding romantic gifts...', progress: 40 },
    { emoji: '💍', message: 'Selecting perfect presents...', progress: 60 },
    { emoji: '💐', message: 'Adding thoughtful details...', progress: 80 },
    { emoji: '❤️', message: 'Ready to celebrate!', progress: 100 },
  ],
  valentines: [
    { emoji: '💘', message: 'Cupid is aiming...', progress: 20 },
    { emoji: '🌹', message: 'Picking the perfect roses...', progress: 40 },
    { emoji: '💝', message: 'Finding love-filled gifts...', progress: 60 },
    { emoji: '💌', message: 'Writing love notes...', progress: 80 },
    { emoji: '💕', message: 'Ready to share the love!', progress: 100 },
  ],
  mothers_day: [
    { emoji: '👩', message: 'Honoring amazing moms...', progress: 20 },
    { emoji: '💐', message: 'Picking beautiful flowers...', progress: 40 },
    { emoji: '🎁', message: 'Finding special gifts...', progress: 60 },
    { emoji: '💝', message: 'Adding heartfelt touches...', progress: 80 },
    { emoji: '❤️', message: 'Ready to show your love!', progress: 100 },
  ],
  fathers_day: [
    { emoji: '👨', message: 'Celebrating awesome dads...', progress: 20 },
    { emoji: '🛠️', message: 'Finding perfect tools...', progress: 40 },
    { emoji: '🎁', message: 'Selecting great gifts...', progress: 60 },
    { emoji: '🏆', message: 'Adding special touches...', progress: 80 },
    { emoji: '👍', message: 'Ready to make dad smile!', progress: 100 },
  ],
  graduation: [
    { emoji: '🎓', message: 'Celebrating achievements...', progress: 20 },
    { emoji: '📚', message: 'Gathering knowledge gifts...', progress: 40 },
    { emoji: '🎁', message: 'Finding perfect presents...', progress: 60 },
    { emoji: '🌟', message: 'Adding congratulatory touches...', progress: 80 },
    { emoji: '🎉', message: 'Ready to celebrate success!', progress: 100 },
  ],
  wedding: [
    { emoji: '💒', message: 'Planning the perfect gift...', progress: 20 },
    { emoji: '💐', message: 'Selecting beautiful items...', progress: 40 },
    { emoji: '💍', message: 'Finding special presents...', progress: 60 },
    { emoji: '🎁', message: 'Wrapping with care...', progress: 80 },
    { emoji: '✨', message: 'Ready for the big day!', progress: 100 },
  ],
  baby_shower: [
    { emoji: '👶', message: 'Welcoming the little one...', progress: 20 },
    { emoji: '🎈', message: 'Preparing baby essentials...', progress: 40 },
    { emoji: '🎁', message: 'Finding adorable gifts...', progress: 60 },
    { emoji: '🧸', message: 'Adding cute touches...', progress: 80 },
    { emoji: '💕', message: 'Ready to celebrate!', progress: 100 },
  ],
  housewarming: [
    { emoji: '🏠', message: 'Warming up the new home...', progress: 20 },
    { emoji: '🪴', message: 'Finding home essentials...', progress: 40 },
    { emoji: '🎁', message: 'Selecting perfect gifts...', progress: 60 },
    { emoji: '✨', message: 'Adding cozy touches...', progress: 80 },
    { emoji: '🏡', message: 'Ready to make it home!', progress: 100 },
  ],
  thank_you: [
    { emoji: '🙏', message: 'Expressing gratitude...', progress: 20 },
    { emoji: '💐', message: 'Finding appreciation gifts...', progress: 40 },
    { emoji: '🎁', message: 'Selecting thoughtful presents...', progress: 60 },
    { emoji: '💝', message: 'Adding special touches...', progress: 80 },
    { emoji: '❤️', message: 'Ready to show thanks!', progress: 100 },
  ],
  just_because: [
    { emoji: '✨', message: 'Spreading some joy...', progress: 20 },
    { emoji: '🎁', message: 'Finding perfect surprises...', progress: 40 },
    { emoji: '💝', message: 'Selecting special gifts...', progress: 60 },
    { emoji: '🌟', message: 'Adding thoughtful touches...', progress: 80 },
    { emoji: '😊', message: 'Ready to surprise them!', progress: 100 },
  ],
  other: [
    { emoji: '🎁', message: 'Finding perfect gifts...', progress: 20 },
    { emoji: '✨', message: 'Searching top retailers...', progress: 40 },
    { emoji: '💝', message: 'Matching to interests...', progress: 60 },
    { emoji: '🌟', message: 'Adding special touches...', progress: 80 },
    { emoji: '🎉', message: 'Almost ready!', progress: 100 },
  ],
};

export function LoadingProgress({ occasion, progress }: LoadingProgressProps) {
  const stages = occasionStages[occasion] || occasionStages.other;
  const [currentStageIndex, setCurrentStageIndex] = useState(0);

  // Determine current stage based on progress
  useEffect(() => {
    for (let i = stages.length - 1; i >= 0; i--) {
      if (progress >= stages[i].progress) {
        setCurrentStageIndex(i);
        break;
      }
    }
  }, [progress, stages]);

  const currentStage = stages[currentStageIndex];

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
      {/* Animated Emoji */}
      <div className="w-32 h-32 mb-8 relative flex items-center justify-center">
        <div className="text-8xl animate-bounce-soft" style={{ animationDuration: '2s' }}>
          {currentStage.emoji}
        </div>
        {/* Spinning ring around emoji */}
        <div className="absolute inset-0 rounded-full border-4 border-[var(--coral-500)]/30"></div>
        <div className="absolute inset-0 rounded-full border-4 border-[var(--coral-500)] border-t-transparent animate-spin" style={{ animationDuration: '3s' }}></div>
      </div>

      {/* Progress Bar */}
      <div className="w-full max-w-md mb-6">
        <div className="h-2 bg-[var(--dark-700)] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[var(--coral-500)] to-[var(--purple-500)] rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs text-[var(--dark-400)]">
          <span>0%</span>
          <span className="font-semibold text-[var(--coral-400)]">{progress}%</span>
          <span>100%</span>
        </div>
      </div>

      {/* Current Stage Message */}
      <h1 className="heading-display text-2xl sm:text-3xl text-white mb-4 animate-fade-in">
        {currentStage.message}
      </h1>

      {/* Stage Indicators */}
      <div className="flex gap-2 mt-6">
        {stages.map((stage, index) => (
          <div
            key={index}
            className={`
              w-2 h-2 rounded-full transition-all duration-300
              ${
                index <= currentStageIndex
                  ? 'bg-[var(--coral-500)] scale-125'
                  : 'bg-[var(--dark-700)]'
              }
            `}
          />
        ))}
      </div>

      {/* Subtle hint */}
      <p className="text-sm text-[var(--dark-400)] mt-8 max-w-md">
        Searching across retailers and matching products to your recipients&apos; interests
      </p>
    </div>
  );
}

export default LoadingProgress;
