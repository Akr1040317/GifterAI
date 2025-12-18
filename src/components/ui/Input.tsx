'use client';

import { InputHTMLAttributes, forwardRef, useState } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightIcon,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || props.name || `input-${Math.random().toString(36).substr(2, 9)}`;

    return (
      <div className={`w-full ${className}`}>
        {label && (
          <label
            htmlFor={inputId}
            className="block mb-1.5 text-sm font-medium text-[var(--navy-700)]"
          >
            {label}
          </label>
        )}
        <div className="relative">
          {leftIcon && (
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--gray-400)]">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={`
              w-full px-4 py-2.5
              bg-white
              border rounded-xl
              text-[var(--navy-900)] placeholder:text-[var(--gray-400)]
              transition-all duration-150
              focus:outline-none focus:ring-2 focus:ring-[var(--coral-300)] focus:border-[var(--coral-400)]
              ${leftIcon ? 'pl-10' : ''}
              ${rightIcon ? 'pr-10' : ''}
              ${
                error
                  ? 'border-[var(--error)] focus:ring-red-200'
                  : 'border-[var(--gray-300)] hover:border-[var(--gray-400)]'
              }
            `}
            {...props}
          />
          {rightIcon && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--gray-400)]">
              {rightIcon}
            </div>
          )}
        </div>
        {(error || hint) && (
          <p
            className={`mt-1.5 text-sm ${
              error ? 'text-[var(--error)]' : 'text-[var(--gray-500)]'
            }`}
          >
            {error || hint}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';

// Textarea variant
interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, hint, className = '', id, ...props }, ref) => {
    const textareaId = id || props.name || `textarea-${Math.random().toString(36).substr(2, 9)}`;

    return (
      <div className={`w-full ${className}`}>
        {label && (
          <label
            htmlFor={textareaId}
            className="block mb-1.5 text-sm font-medium text-[var(--navy-700)]"
          >
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className={`
            w-full px-4 py-2.5
            bg-white
            border rounded-xl
            text-[var(--navy-900)] placeholder:text-[var(--gray-400)]
            transition-all duration-150
            focus:outline-none focus:ring-2 focus:ring-[var(--coral-300)] focus:border-[var(--coral-400)]
            resize-y min-h-[100px]
            ${
              error
                ? 'border-[var(--error)] focus:ring-red-200'
                : 'border-[var(--gray-300)] hover:border-[var(--gray-400)]'
            }
          `}
          {...props}
        />
        {(error || hint) && (
          <p
            className={`mt-1.5 text-sm ${
              error ? 'text-[var(--error)]' : 'text-[var(--gray-500)]'
            }`}
          >
            {error || hint}
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';

// Search input with autocomplete support
interface SearchInputProps extends Omit<InputProps, 'onChange' | 'onSelect'> {
  value: string;
  onChange: (value: string) => void;
  suggestions?: string[];
  onSuggestionSelect?: (value: string) => void;
}

export function SearchInput({
  value,
  onChange,
  suggestions = [],
  onSuggestionSelect,
  placeholder = 'Search...',
  ...props
}: SearchInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const filteredSuggestions = suggestions.filter((s) =>
    s.toLowerCase().includes(value.toLowerCase())
  );

  return (
    <div className="relative">
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setTimeout(() => setIsOpen(false), 200)}
        placeholder={placeholder}
        leftIcon={
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        }
        {...props}
      />
      {isOpen && filteredSuggestions.length > 0 && (
        <div className="
          absolute z-10 w-full mt-1
          bg-white border border-[var(--gray-200)]
          rounded-xl shadow-lg
          max-h-60 overflow-y-auto
        ">
          {filteredSuggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => {
                onSuggestionSelect?.(suggestion);
                onChange('');
                setIsOpen(false);
              }}
              className="
                w-full px-4 py-2.5 text-left
                text-[var(--navy-700)]
                hover:bg-[var(--gray-50)]
                transition-colors
                first:rounded-t-xl last:rounded-b-xl
              "
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default Input;

