import React, { useEffect, useState } from 'react';

interface NumberInputProps {
  id?: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  ariaLabel?: string;
  className?: string;
  onValueChange: (val: number) => void;
}

/**
 * Controlled numeric input that lets users freely clear the field (empty string)
 * and type new numbers or decimals without snapping back mid-edit.
 */
export const NumberInput: React.FC<NumberInputProps> = ({
  id,
  value,
  min = 0,
  max,
  step = 1,
  ariaLabel,
  className = '',
  onValueChange,
}) => {
  const [text, setText] = useState<string>(String(value));
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (!isFocused) {
      setText(String(value));
    }
  }, [value, isFocused]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    setText(raw);

    if (raw.trim() === '') {
      onValueChange(0);
      return;
    }

    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      const bounded = max !== undefined ? Math.min(max, parsed) : parsed;
      onValueChange(bounded);
    }
  };

  const handleBlur = () => {
    setIsFocused(false);
    const trimmed = text.trim();
    const parsed = trimmed === '' ? NaN : Number(trimmed);
    let finalVal = Number.isNaN(parsed) ? min : parsed;
    if (finalVal < min) finalVal = min;
    if (max !== undefined && finalVal > max) finalVal = max;
    setText(String(finalVal));
    if (finalVal !== value) {
      onValueChange(finalVal);
    }
  };

  return (
    <input
      id={id}
      type="number"
      min={min}
      max={max}
      step={step}
      aria-label={ariaLabel}
      value={text}
      onFocus={() => setIsFocused(true)}
      onChange={handleChange}
      onBlur={handleBlur}
      className={className}
    />
  );
};
