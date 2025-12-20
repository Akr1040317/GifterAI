'use client';

import { useState } from 'react';
import { Chip } from './Chip';

interface DatePickerProps {
  label?: string;
  value?: string; // ISO date string
  onChange: (date: string) => void;
  minDate?: string;
  error?: string;
}

export function DatePicker({
  label,
  value,
  onChange,
  minDate = new Date().toISOString().split('T')[0],
  error,
}: DatePickerProps) {
  const [showCalendar, setShowCalendar] = useState(false);

  // Quick select presets
  const presets = [
    { label: 'This week', days: 7 },
    { label: '2 weeks', days: 14 },
    { label: '1 month', days: 30 },
    { label: '2 months', days: 60 },
    { label: 'No rush', days: 180 },
  ];

  const addDays = (days: number) => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().split('T')[0];
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const isPresetSelected = (days: number) => {
    if (!value) return false;
    const presetDate = addDays(days);
    return value === presetDate;
  };

  return (
    <div className="w-full">
      {label && (
        <label className="block mb-2 text-sm font-medium text-[var(--dark-200)]">
          {label}
        </label>
      )}

      {/* Quick presets */}
      <div className="flex flex-wrap gap-2 mb-3">
        {presets.map((preset) => (
          <Chip
            key={preset.days}
            selected={isPresetSelected(preset.days)}
            onClick={() => onChange(addDays(preset.days))}
          >
            {preset.label}
          </Chip>
        ))}
      </div>

      {/* Date input */}
      <div className="relative">
        <input
          type="date"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          min={minDate}
          className={`
            w-full px-4 py-3 rounded-xl
            bg-[var(--dark-800)] border border-[var(--dark-700)]
            text-white
            transition-all duration-200
            focus:outline-none focus:border-[var(--coral-500)] focus:ring-2 focus:ring-[var(--coral-500)]/20
            [&::-webkit-calendar-picker-indicator]:filter
            [&::-webkit-calendar-picker-indicator]:invert
            ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''}
          `}
        />
        
        {value && (
          <div className="mt-2 text-sm text-[var(--dark-300)]">
            📅 Need by: <span className="text-white">{formatDate(value)}</span>
          </div>
        )}
      </div>

      {error && (
        <p className="mt-1.5 text-sm text-red-400">{error}</p>
      )}
    </div>
  );
}

export default DatePicker;
