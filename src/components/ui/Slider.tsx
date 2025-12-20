'use client';

interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  leftLabel?: string;
  rightLabel?: string;
  showValue?: boolean;
  formatValue?: (value: number) => string;
  disabled?: boolean;
}

export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  leftLabel,
  rightLabel,
  showValue = false,
  formatValue,
  disabled = false,
}: SliderProps) {
  const percentage = ((value - min) / (max - min)) * 100;

  return (
    <div className="w-full">
      {(label || showValue) && (
        <div className="flex items-center justify-between mb-2">
          {label && (
            <label className="text-sm font-medium text-[var(--dark-200)]">
              {label}
            </label>
          )}
          {showValue && (
            <span className="text-sm font-semibold text-[var(--coral-400)]">
              {formatValue ? formatValue(value) : value}
            </span>
          )}
        </div>
      )}
      
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          disabled={disabled}
          className="
            w-full h-2 rounded-full appearance-none cursor-pointer
            bg-[var(--dark-700)]
            disabled:opacity-50 disabled:cursor-not-allowed
            [&::-webkit-slider-thumb]:appearance-none
            [&::-webkit-slider-thumb]:w-5
            [&::-webkit-slider-thumb]:h-5
            [&::-webkit-slider-thumb]:rounded-full
            [&::-webkit-slider-thumb]:bg-gradient-to-br
            [&::-webkit-slider-thumb]:from-[var(--coral-400)]
            [&::-webkit-slider-thumb]:to-[var(--coral-600)]
            [&::-webkit-slider-thumb]:shadow-lg
            [&::-webkit-slider-thumb]:shadow-[var(--coral-500)]/30
            [&::-webkit-slider-thumb]:border-2
            [&::-webkit-slider-thumb]:border-white/20
            [&::-webkit-slider-thumb]:cursor-pointer
            [&::-webkit-slider-thumb]:transition-transform
            [&::-webkit-slider-thumb]:duration-150
            [&::-webkit-slider-thumb]:hover:scale-110
            [&::-moz-range-thumb]:w-5
            [&::-moz-range-thumb]:h-5
            [&::-moz-range-thumb]:rounded-full
            [&::-moz-range-thumb]:bg-gradient-to-br
            [&::-moz-range-thumb]:from-[var(--coral-400)]
            [&::-moz-range-thumb]:to-[var(--coral-600)]
            [&::-moz-range-thumb]:shadow-lg
            [&::-moz-range-thumb]:border-2
            [&::-moz-range-thumb]:border-white/20
            [&::-moz-range-thumb]:cursor-pointer
          "
          style={{
            background: `linear-gradient(to right, var(--coral-500) 0%, var(--coral-500) ${percentage}%, var(--dark-700) ${percentage}%, var(--dark-700) 100%)`,
          }}
        />
      </div>
      
      {(leftLabel || rightLabel) && (
        <div className="flex justify-between mt-2 text-xs text-[var(--dark-400)]">
          <span>{leftLabel}</span>
          <span>{rightLabel}</span>
        </div>
      )}
    </div>
  );
}

// Pre-configured budget slider
interface BudgetSliderProps {
  value: number; // in cents
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function BudgetSlider({ value, onChange, disabled = false }: BudgetSliderProps) {
  // Budget range: $10 - $1000
  const minCents = 1000;
  const maxCents = 100000;
  
  // Use logarithmic scale for better UX
  const logMin = Math.log(minCents);
  const logMax = Math.log(maxCents);
  
  const valueToSlider = (cents: number) => {
    const log = Math.log(Math.max(minCents, Math.min(maxCents, cents)));
    return ((log - logMin) / (logMax - logMin)) * 100;
  };
  
  const sliderToValue = (slider: number) => {
    const log = (slider / 100) * (logMax - logMin) + logMin;
    return Math.round(Math.exp(log) / 500) * 500; // Round to nearest $5
  };
  
  const sliderValue = valueToSlider(value);
  
  const formatBudget = (cents: number) => {
    return `$${(cents / 100).toLocaleString()}`;
  };

  return (
    <div className="space-y-3">
      <Slider
        value={sliderValue}
        onChange={(v) => onChange(sliderToValue(v))}
        min={0}
        max={100}
        step={0.5}
        showValue
        formatValue={() => formatBudget(value)}
        disabled={disabled}
      />
      
      {/* Quick select buttons */}
      <div className="flex flex-wrap gap-2">
        {[25, 50, 100, 200, 500].map((amount) => (
          <button
            key={amount}
            type="button"
            onClick={() => onChange(amount * 100)}
            className={`
              px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200
              ${
                value === amount * 100
                  ? 'bg-[var(--coral-500)]/20 text-[var(--coral-400)] border border-[var(--coral-500)]/50'
                  : 'bg-[var(--dark-700)] text-[var(--dark-300)] hover:bg-[var(--dark-600)] border border-transparent'
              }
            `}
          >
            ${amount}
          </button>
        ))}
      </div>
    </div>
  );
}

// Pre-configured preference slider
interface PreferenceSliderProps {
  value: number; // 0-100
  onChange: (value: number) => void;
  leftLabel: string;
  rightLabel: string;
  disabled?: boolean;
}

export function PreferenceSlider({
  value,
  onChange,
  leftLabel,
  rightLabel,
  disabled = false,
}: PreferenceSliderProps) {
  return (
    <Slider
      value={value}
      onChange={onChange}
      min={0}
      max={100}
      step={5}
      leftLabel={leftLabel}
      rightLabel={rightLabel}
      disabled={disabled}
    />
  );
}

export default Slider;
