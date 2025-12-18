'use client';

import { useState, useRef, useEffect } from 'react';

interface DatePickerProps {
  value: string; // ISO date string
  onChange: (date: string) => void;
  label?: string;
  error?: string;
  minDate?: string;
  maxDate?: string;
  presets?: { label: string; days: number }[];
}

export function DatePicker({
  value,
  onChange,
  label,
  error,
  minDate,
  maxDate,
  presets = [
    { label: '1 week', days: 7 },
    { label: '2 weeks', days: 14 },
    { label: '1 month', days: 30 },
    { label: '2 months', days: 60 },
  ],
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handlePresetClick = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    onChange(date.toISOString().split('T')[0]);
    setIsOpen(false);
  };

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const getDaysUntil = (dateStr: string) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    date.setHours(0, 0, 0, 0);
    const diff = Math.ceil((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  const daysUntil = value ? getDaysUntil(value) : null;

  return (
    <div ref={containerRef} className="w-full">
      {label && (
        <label className="block mb-1.5 text-sm font-medium text-[var(--navy-700)]">
          {label}
        </label>
      )}
      
      <div className="relative">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={`
            w-full px-4 py-2.5
            bg-white
            border rounded-xl
            text-left
            transition-all duration-150
            focus:outline-none focus:ring-2 focus:ring-[var(--coral-300)]
            ${error ? 'border-[var(--error)]' : 'border-[var(--gray-300)] hover:border-[var(--gray-400)]'}
          `}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <svg
                className="w-5 h-5 text-[var(--gray-400)]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span className={value ? 'text-[var(--navy-900)]' : 'text-[var(--gray-400)]'}>
                {value ? formatDisplayDate(value) : 'Select a date'}
              </span>
            </div>
            {daysUntil !== null && daysUntil >= 0 && (
              <span className="text-sm text-[var(--coral-600)] font-medium">
                {daysUntil === 0 ? 'Today' : `${daysUntil} days`}
              </span>
            )}
          </div>
        </button>

        {isOpen && (
          <div className="
            absolute z-20 w-full mt-2
            bg-white border border-[var(--gray-200)]
            rounded-xl shadow-xl
            p-4
          ">
            {/* Quick presets */}
            <div className="mb-4">
              <p className="text-xs font-medium text-[var(--gray-500)] mb-2">
                Need by...
              </p>
              <div className="flex flex-wrap gap-2">
                {presets.map((preset) => (
                  <button
                    key={preset.days}
                    type="button"
                    onClick={() => handlePresetClick(preset.days)}
                    className="
                      px-3 py-1.5 text-sm font-medium
                      bg-[var(--gray-100)] text-[var(--navy-600)]
                      rounded-lg
                      hover:bg-[var(--coral-100)] hover:text-[var(--coral-700)]
                      transition-colors
                    "
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Native date input */}
            <div>
              <p className="text-xs font-medium text-[var(--gray-500)] mb-2">
                Or pick a specific date
              </p>
              <input
                type="date"
                value={value}
                onChange={(e) => {
                  onChange(e.target.value);
                  setIsOpen(false);
                }}
                min={minDate || new Date().toISOString().split('T')[0]}
                max={maxDate}
                className="
                  w-full px-3 py-2
                  border border-[var(--gray-300)] rounded-lg
                  text-[var(--navy-900)]
                  focus:outline-none focus:ring-2 focus:ring-[var(--coral-300)]
                "
              />
            </div>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-1.5 text-sm text-[var(--error)]">{error}</p>
      )}
    </div>
  );
}

export default DatePicker;

