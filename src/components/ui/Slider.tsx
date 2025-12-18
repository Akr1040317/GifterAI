'use client';

import { InputHTMLAttributes, forwardRef } from 'react';

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  leftLabel?: string;
  rightLabel?: string;
  showValue?: boolean;
  valueFormatter?: (value: number) => string;
}

export const Slider = forwardRef<HTMLInputElement, SliderProps>(
  (
    {
      value,
      onChange,
      min = 0,
      max = 100,
      step = 1,
      leftLabel,
      rightLabel,
      showValue = false,
      valueFormatter = (v) => v.toString(),
      className = '',
      ...props
    },
    ref
  ) => {
    const percentage = ((value - min) / (max - min)) * 100;

    return (
      <div className={`w-full ${className}`}>
        {(leftLabel || rightLabel) && (
          <div className="flex justify-between mb-2 text-sm text-[var(--navy-600)]">
            <span>{leftLabel}</span>
            {showValue && (
              <span className="font-medium text-[var(--coral-600)]">
                {valueFormatter(value)}
              </span>
            )}
            <span>{rightLabel}</span>
          </div>
        )}
        <div className="relative">
          <input
            ref={ref}
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="
              w-full h-2 appearance-none cursor-pointer
              bg-[var(--gray-200)] rounded-full
              focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--coral-300)]
              [&::-webkit-slider-thumb]:appearance-none
              [&::-webkit-slider-thumb]:w-5
              [&::-webkit-slider-thumb]:h-5
              [&::-webkit-slider-thumb]:rounded-full
              [&::-webkit-slider-thumb]:bg-[var(--coral-500)]
              [&::-webkit-slider-thumb]:shadow-md
              [&::-webkit-slider-thumb]:cursor-pointer
              [&::-webkit-slider-thumb]:transition-transform
              [&::-webkit-slider-thumb]:duration-150
              [&::-webkit-slider-thumb]:hover:scale-110
              [&::-webkit-slider-thumb]:active:scale-95
              [&::-moz-range-thumb]:w-5
              [&::-moz-range-thumb]:h-5
              [&::-moz-range-thumb]:rounded-full
              [&::-moz-range-thumb]:bg-[var(--coral-500)]
              [&::-moz-range-thumb]:border-none
              [&::-moz-range-thumb]:shadow-md
              [&::-moz-range-thumb]:cursor-pointer
            "
            style={{
              background: `linear-gradient(to right, var(--coral-400) 0%, var(--coral-400) ${percentage}%, var(--gray-200) ${percentage}%, var(--gray-200) 100%)`,
            }}
            {...props}
          />
        </div>
      </div>
    );
  }
);

Slider.displayName = 'Slider';

// Budget slider with predefined amounts
interface BudgetSliderProps {
  value: number; // in cents
  onChange: (value: number) => void;
  presets?: number[]; // in cents
  min?: number;
  max?: number;
}

export function BudgetSlider({
  value,
  onChange,
  presets = [2500, 5000, 7500, 10000, 15000, 25000, 50000],
  min = 1000,
  max = 50000,
}: BudgetSliderProps) {
  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(cents / 100);
  };

  return (
    <div className="space-y-4">
      <Slider
        value={value}
        onChange={onChange}
        min={min}
        max={max}
        step={500}
        leftLabel={formatCurrency(min)}
        rightLabel={formatCurrency(max)}
        showValue
        valueFormatter={formatCurrency}
      />
      <div className="flex flex-wrap gap-2 justify-center">
        {presets.map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => onChange(preset)}
            className={`
              px-3 py-1.5 text-sm font-medium rounded-lg
              transition-all duration-150
              ${
                value === preset
                  ? 'bg-[var(--coral-500)] text-white'
                  : 'bg-[var(--gray-100)] text-[var(--navy-600)] hover:bg-[var(--gray-200)]'
              }
            `}
          >
            {formatCurrency(preset)}
          </button>
        ))}
      </div>
    </div>
  );
}

export default Slider;

