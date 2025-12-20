'use client';

import { ReactNode } from 'react';

interface ChipProps {
  children: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'interest' | 'avoid';
  removable?: boolean;
  onRemove?: () => void;
  icon?: ReactNode;
}

export function Chip({
  children,
  selected = false,
  onClick,
  disabled = false,
  size = 'md',
  variant = 'default',
  removable = false,
  onRemove,
  icon,
}: ChipProps) {
  const sizeStyles = {
    sm: 'px-2.5 py-1 text-xs gap-1',
    md: 'px-3 py-1.5 text-sm gap-1.5',
    lg: 'px-4 py-2 text-base gap-2',
  };

  const getVariantStyles = () => {
    if (variant === 'avoid') {
      return selected
        ? 'bg-red-500/20 text-red-400 border-red-500/50'
        : 'bg-[var(--dark-800)] text-[var(--dark-300)] border-[var(--dark-700)] hover:border-[var(--dark-600)]';
    }
    if (variant === 'interest') {
      return selected
        ? 'bg-[var(--coral-500)]/20 text-[var(--coral-400)] border-[var(--coral-500)]/50'
        : 'bg-[var(--dark-800)] text-[var(--dark-300)] border-[var(--dark-700)] hover:border-[var(--dark-600)]';
    }
    // default
    return selected
      ? 'bg-[var(--coral-500)]/20 text-[var(--coral-400)] border-[var(--coral-500)]/50'
      : 'bg-[var(--dark-800)] text-[var(--dark-300)] border-[var(--dark-700)] hover:border-[var(--dark-600)] hover:text-white';
  };

  const handleClick = () => {
    if (!disabled && onClick) {
      onClick();
    }
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onRemove) {
      onRemove();
    }
  };

  // Use a div wrapper when removable to avoid nested buttons (hydration error)
  const chipContent = (
    <>
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span>{children}</span>
      {removable && (
        <span
          role="button"
          tabIndex={0}
          onClick={handleRemove}
          onKeyDown={(e) => e.key === 'Enter' && onRemove?.()}
          className="ml-1 p-0.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </span>
      )}
    </>
  );

  const baseClassName = `
    inline-flex items-center
    rounded-full border
    font-medium
    transition-all duration-200
    ${sizeStyles[size]}
    ${getVariantStyles()}
    ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
  `;

  // When removable, use a div to avoid nested buttons
  if (removable) {
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={(e) => e.key === 'Enter' && onClick?.()}
        className={baseClassName}
      >
        {chipContent}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      className={baseClassName}
    >
      {chipContent}
    </button>
  );
}

interface ChipGroupProps {
  children: ReactNode;
  label?: string;
  wrap?: boolean;
}

export function ChipGroup({ children, label, wrap = true }: ChipGroupProps) {
  return (
    <div>
      {label && (
        <label className="block mb-2 text-sm font-medium text-[var(--dark-200)]">
          {label}
        </label>
      )}
      <div className={`flex gap-2 ${wrap ? 'flex-wrap' : 'overflow-x-auto'}`}>
        {children}
      </div>
    </div>
  );
}

// Predefined chip data for common use cases
export const VIBE_TAGS = [
  'Adventurous',
  'Creative',
  'Tech-savvy',
  'Homebody',
  'Foodie',
  'Fitness enthusiast',
  'Bookworm',
  'Minimalist',
  'Luxury lover',
  'Eco-conscious',
  'Practical',
  'Sentimental',
  'Trendy',
  'Classic/Traditional',
  'DIY/Maker',
  'Music lover',
  'Sports fan',
  'Pet lover',
  'Gamer',
  'Artsy',
];

export const AGE_RANGES = [
  '0-12',
  '13-17',
  '18-24',
  '25-34',
  '35-44',
  '45-54',
  '55-64',
  '65+',
];

export const RELATIONSHIPS = [
  'Partner/Spouse',
  'Parent',
  'Sibling',
  'Child',
  'Grandparent',
  'Friend',
  'Coworker',
  'Boss',
  'Teacher',
  'Neighbor',
  'In-law',
  'Other',
];

export const BUDGET_PRESETS = [
  { label: 'Under $25', value: 2500 },
  { label: '$25-$50', value: 5000 },
  { label: '$50-$100', value: 10000 },
  { label: '$100-$200', value: 20000 },
  { label: '$200-$500', value: 50000 },
  { label: '$500+', value: 100000 },
];

export const NEED_BY_PRESETS = [
  { label: 'This week', days: 7 },
  { label: 'Next week', days: 14 },
  { label: 'This month', days: 30 },
  { label: '2-3 months', days: 90 },
  { label: 'No rush', days: 365 },
];
