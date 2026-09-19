'use client';

import * as React from 'react';
import { ChevronDown, Check, FileText } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface NotebookSelectOption {
  value: string;
  label: string;
  subLabel?: string;
  badge?: string;
  badgeVariant?: 'success' | 'warning' | 'default';
  icon?: React.ReactNode;
}

interface NotebookSelectProps {
  value: string;
  onChange: (value: string) => void;
  options: NotebookSelectOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  buttonClassName?: string;
  menuClassName?: string;
}

export function NotebookSelect({
  value,
  onChange,
  options,
  placeholder = 'Select an option...',
  disabled = false,
  className,
  buttonClassName,
  menuClassName,
}: NotebookSelectProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  // Close on outside click
  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Keyboard navigation: Escape closes
  React.useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (val: string) => {
    onChange(val);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={cn('relative w-full text-left select-none', className)}>
      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={cn(
          'w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm transition-all duration-150',
          'bg-[#FAF7EE] dark:bg-[#1E1B18] text-[#332A22] dark:text-[#E8E2D9]',
          'border border-[#E2D8C7] dark:border-[#383129] shadow-xs',
          'hover:border-amber-700/40 dark:hover:border-amber-500/40 hover:bg-[#F7F2E6] dark:hover:bg-[#25211D]',
          'focus:outline-none focus:ring-2 focus:ring-amber-700/20 dark:focus:ring-amber-400/20',
          disabled && 'opacity-50 cursor-not-allowed hover:border-[#E2D8C7] hover:bg-[#FAF7EE]',
          isOpen && 'ring-2 ring-amber-700/20 dark:ring-amber-400/20 border-amber-700/40 dark:border-amber-500/40',
          buttonClassName
        )}
      >
        <div className="flex items-center gap-2.5 truncate min-w-0">
          {selectedOption?.icon ? (
            <span className="shrink-0 text-amber-800 dark:text-amber-400">{selectedOption.icon}</span>
          ) : (
            <FileText className="w-4 h-4 text-amber-800/70 dark:text-amber-400/70 shrink-0" />
          )}
          <span className="truncate font-medium">
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          {selectedOption?.badge && (
            <span
              className={cn(
                'text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-md shrink-0',
                selectedOption.badgeVariant === 'success' || selectedOption.badge === 'ready'
                  ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-300/40 dark:border-emerald-800/40'
                  : 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300/40 dark:border-amber-800/40'
              )}
            >
              {selectedOption.badge}
            </span>
          )}
        </div>

        <ChevronDown
          className={cn(
            'w-4 h-4 text-[#8C7E70] dark:text-[#A89C8F] shrink-0 transition-transform duration-200',
            isOpen && 'rotate-180 text-amber-800 dark:text-amber-400'
          )}
        />
      </button>

      {/* Dropdown Menu Panel */}
      {isOpen && (
        <div
          className={cn(
            'absolute z-50 mt-1.5 w-full max-h-60 overflow-y-auto rounded-2xl p-1.5',
            'bg-[#FDFBF7] dark:bg-[#1C1917] text-[#332A22] dark:text-[#E8E2D9]',
            'border border-[#E5DDD0] dark:border-[#383129]',
            'shadow-xl shadow-amber-950/10 dark:shadow-black/40',
            'animate-in fade-in-0 zoom-in-95 duration-100',
            menuClassName
          )}
        >
          {options.length === 0 ? (
            <div className="py-3 px-4 text-xs text-center text-muted-foreground">
              No options available
            </div>
          ) : (
            <div className="space-y-0.5">
              {options.map((option) => {
                const isSelected = option.value === value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => handleSelect(option.value)}
                    className={cn(
                      'w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium text-left transition-colors',
                      isSelected
                        ? 'bg-amber-100/80 dark:bg-amber-950/70 text-amber-950 dark:text-amber-100 font-semibold shadow-2xs'
                        : 'text-[#4A3E31] dark:text-[#D4CCC1] hover:bg-amber-50/80 dark:hover:bg-[#25211D] hover:text-[#251E17] dark:hover:text-[#F3EEE7]'
                    )}
                  >
                    <div className="flex items-center gap-2.5 truncate min-w-0">
                      {option.icon ? (
                        <span className="shrink-0 text-amber-800 dark:text-amber-400">{option.icon}</span>
                      ) : (
                        <FileText className="w-3.5 h-3.5 text-amber-800/70 dark:text-amber-400/70 shrink-0" />
                      )}
                      <div className="truncate flex flex-col">
                        <span className="truncate">{option.label}</span>
                        {option.subLabel && (
                          <span className="text-[10px] text-muted-foreground font-normal truncate">
                            {option.subLabel}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      {option.badge && (
                        <span
                          className={cn(
                            'text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md',
                            option.badgeVariant === 'success' || option.badge === 'ready'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border border-emerald-300/40 dark:border-emerald-800/40'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border border-amber-300/40 dark:border-amber-800/40'
                          )}
                        >
                          {option.badge}
                        </span>
                      )}
                      {isSelected && (
                        <Check className="w-3.5 h-3.5 text-amber-800 dark:text-amber-400 shrink-0" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
