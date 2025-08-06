import React, { useState, useEffect } from 'react';
import { Send } from 'lucide-react';
import { ValidationResult } from '../types/game';

interface PasswordInputProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  validationResult: ValidationResult | null;
  disabled: boolean;
}

const PasswordInput: React.FC<PasswordInputProps> = ({
  value,
  onChange,
  onSubmit,
  validationResult,
  disabled
}) => {
  const [shouldShake, setShouldShake] = useState(false);

  useEffect(() => {
    if (validationResult && !validationResult.success) {
      setShouldShake(true);
      const timer = setTimeout(() => setShouldShake(false), 600);
      return () => clearTimeout(timer);
    }
  }, [validationResult]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disabled && value.trim()) {
      onSubmit();
    }
  };

  const inputClassName = `
    w-full px-4 py-3 text-lg border-2 rounded-lg 
    focus:outline-none focus:ring-2 focus:ring-olive-400 focus:border-olive-400
    transition-all duration-200
    ${validationResult && !validationResult.success 
      ? 'border-red-400 bg-red-50' 
      : 'border-stone-300 bg-white hover:border-stone-400'
    }
    ${shouldShake ? 'animate-shake' : ''}
    ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
  `;

  return (
    <div className="w-full max-w-lg mx-auto">
      <form onSubmit={handleSubmit} className="flex gap-3">
        <input
          type="password"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter your password..."
          className={inputClassName}
          disabled={disabled}
        />
        <button
          type="submit"
          disabled={disabled || !value.trim()}
          className="px-6 py-3 bg-olive-600 hover:bg-olive-700 disabled:bg-stone-300 disabled:cursor-not-allowed text-white rounded-lg transition-colors flex items-center gap-2"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Submit</span>
        </button>
      </form>
    </div>
  );
};

export default PasswordInput;