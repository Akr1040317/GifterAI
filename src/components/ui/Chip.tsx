'use client';

import { ButtonHTMLAttributes, forwardRef } from 'react';

type ChipVariant = 'default' | 'selected' | 'outline';
type ChipSize = 'sm' | 'md' | 'lg';

interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ChipVariant;
  size?: ChipSize;
  selected?: boolean;
  removable?: boolean;
  onRemove?: () => void;
  leftIcon?: React.ReactNode;
}

const variantStyles: Record<ChipVariant, { base: string; selected: string }> = {
  default: {
    base: `
      bg-[var(--gray-100)] text-[var(--navy-700)]
      hover:bg-[var(--gray-200)]
      border border-transparent
    `,
    selected: `
      bg-[var(--coral-100)] text-[var(--coral-700)]
      border border-[var(--coral-300)]
      hover:bg-[var(--coral-200)]
    `,
  },
  selected: {
    base: `
      bg-[var(--coral-500)] text-white
      hover:bg-[var(--coral-600)]
    `,
    selected: `
      bg-[var(--coral-500)] text-white
      hover:bg-[var(--coral-600)]
    `,
  },
  outline: {
    base: `
      bg-transparent text-[var(--navy-600)]
      border border-[var(--gray-300)]
      hover:border-[var(--coral-400)] hover:text-[var(--coral-600)]
    `,
    selected: `
      bg-[var(--coral-50)] text-[var(--coral-600)]
      border border-[var(--coral-400)]
    `,
  },
};

const sizeStyles: Record<ChipSize, string> = {
  sm: 'px-2.5 py-1 text-xs gap-1',
  md: 'px-3 py-1.5 text-sm gap-1.5',
  lg: 'px-4 py-2 text-base gap-2',
};

export const Chip = forwardRef<HTMLButtonElement, ChipProps>(
  (
    {
      variant = 'default',
      size = 'md',
      selected = false,
      removable = false,
      onRemove,
      leftIcon,
      className = '',
      children,
      onClick,
      ...props
    },
    ref
  ) => {
    const styles = variantStyles[variant];

    const handleRemove = (e: React.MouseEvent) => {
      e.stopPropagation();
      onRemove?.();
    };

    return (
      <button
        ref={ref}
        type="button"
        onClick={onClick}
        className={`
          inline-flex items-center justify-center
          font-medium rounded-full
          transition-all duration-150 ease-out
          focus-ring
          ${selected ? styles.selected : styles.base}
          ${sizeStyles[size]}
          ${className}
        `}
        {...props}
      >
        {leftIcon && <span className="flex-shrink-0">{leftIcon}</span>}
        <span>{children}</span>
        {removable && (
          <button
            type="button"
            onClick={handleRemove}
            className="
              ml-1 -mr-1 p-0.5 rounded-full
              hover:bg-black/10
              transition-colors
            "
            aria-label="Remove"
          >
            <svg
              className="w-3 h-3"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        )}
      </button>
    );
  }
);

Chip.displayName = 'Chip';

// Chip Group for selecting multiple options
interface ChipGroupProps<T extends string> {
  options: { value: T; label: string; icon?: React.ReactNode }[];
  selected: T[];
  onChange: (selected: T[]) => void;
  multiple?: boolean;
  size?: ChipSize;
  className?: string;
}

export function ChipGroup<T extends string>({
  options,
  selected,
  onChange,
  multiple = true,
  size = 'md',
  className = '',
}: ChipGroupProps<T>) {
  const handleSelect = (value: T) => {
    if (multiple) {
      if (selected.includes(value)) {
        onChange(selected.filter((v) => v !== value));
      } else {
        onChange([...selected, value]);
      }
    } else {
      onChange(selected.includes(value) ? [] : [value]);
    }
  };

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {options.map((option) => (
        <Chip
          key={option.value}
          size={size}
          selected={selected.includes(option.value)}
          onClick={() => handleSelect(option.value)}
          leftIcon={option.icon}
        >
          {option.label}
        </Chip>
      ))}
    </div>
  );
}

export default Chip;

