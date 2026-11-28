import { useId, useState, useMemo, useRef, useEffect } from 'react';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectScrollUpButton,
  SelectScrollDownButton,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';

export interface SelectOption {
  value: string;
  label: string;
}

interface SearchableSelectFieldProps {
  id: string;
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  options: readonly SelectOption[];
  placeholder?: string;
  error?: string;
  description?: string;
  disabled?: boolean;
  containerClassName?: string;
  searchPlaceholder?: string;
  noResultsMessage?: string;
}

export function SearchableSelectField({
  id,
  label,
  value,
  onValueChange,
  options,
  placeholder,
  error,
  description,
  disabled,
  containerClassName,
  searchPlaceholder = 'Search...',
  noResultsMessage = 'No results found',
}: SearchableSelectFieldProps) {
  const descriptionId = useId();
  const errorId = `${id}-error`;
  const describedBy = [description ? descriptionId : null, error ? errorId : null]
    .filter(Boolean)
    .join(' ');
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const filteredOptions = useMemo(() => {
    if (!searchQuery.trim()) return options;
    const query = searchQuery.toLowerCase();
    return options.filter(
      (option) =>
        option.label.toLowerCase().includes(query) ||
        option.value.toLowerCase().includes(query)
    );
  }, [options, searchQuery]);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Reset search when closing
  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      setSearchQuery('');
    }
  };

  const handleSelectItem = (optionValue: string) => {
    onValueChange(optionValue);
    setSearchQuery('');
  };

  return (
    <div className={cn('space-y-2', containerClassName)}>
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={onValueChange} disabled={disabled} open={isOpen} onOpenChange={handleOpenChange}>
        <SelectTrigger
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={cn(error && 'border-destructive focus:ring-destructive')}
        >
          <SelectValue placeholder={placeholder ?? 'Select an option'} />
        </SelectTrigger>
        <SelectContent>
          {/* Search Input */}
          <div className="relative px-2 py-1.5">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="flex h-9 w-full rounded-md border border-input bg-background px-8 py-1.5 text-sm outline-none focus:border-ring focus:ring-2 focus:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
              disabled={disabled}
              aria-label="Search options"
            />
          </div>

          {/* Options List */}
          {filteredOptions.length > 0 ? (
            <>
              {filteredOptions.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value}
                  onSelect={() => handleSelectItem(option.value)}
                >
                  {option.label}
                </SelectItem>
              ))}
            </>
          ) : (
            <SelectItem disabled className="text-muted-foreground" value="">
              {noResultsMessage}
            </SelectItem>
          )}

          <SelectScrollUpButton className="flex cursor-default items-center justify-center px-1 text-bg-muted">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
              <path d="m18 15-6-6-6 6" />
            </svg>
          </SelectScrollUpButton>
          <SelectScrollDownButton className="flex cursor-default items-center justify-center px-1 text-bg-muted">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </SelectScrollDownButton>
        </SelectContent>
      </Select>
      {description && !error ? (
        <p id={descriptionId} className="text-xs text-muted-foreground">
          {description}
        </p>
      ) : null}
      {error ? (
        <p id={errorId} className="text-sm font-medium text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}