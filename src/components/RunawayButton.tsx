import React, { useState } from 'react';

interface RunawayButtonProps {
  label: string;
  tauntLabels?: string[];
  onSuccessClick: () => void;
  onEscape?: () => void;
  maxEscapes?: number;
  variant?: 'red' | 'blue' | 'grey';
  className?: string;
  disabled?: boolean;
  shrinkExpand?: boolean;
}

const OFFSETS = [
  { x: 64, y: -22 },
  { x: -72, y: 20 },
  { x: 54, y: 26 },
  { x: -58, y: -20 },
];

export const RunawayButton: React.FC<RunawayButtonProps> = ({
  label,
  tauntLabels = ['Catch me if you can!', 'Too slow saar!', 'Hehe missed!', 'Almost caught me!'],
  onSuccessClick,
  onEscape,
  maxEscapes = 3,
  variant = 'red',
  className = '',
  disabled = false,
  shrinkExpand = true,
}) => {
  const [escapes, setEscapes] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);

  const canStillEscape = !disabled && escapes < maxEscapes;

  const triggerEscape = () => {
    if (!canStillEscape) return;
    const next = escapes + 1;
    setEscapes(next);
    const chosen = OFFSETS[(next - 1) % OFFSETS.length];
    setOffset(chosen);
    if (shrinkExpand) {
      setScale(next % 2 === 1 ? 0.84 : 1.12);
    }
    onEscape?.();

    // If that was the last escape, return to normal scale smoothly so clicking is super fair
    if (next >= maxEscapes) {
      window.setTimeout(() => {
        setOffset({ x: 0, y: 0 });
        setScale(1);
      }, 650);
    }
  };

  const handleClick = () => {
    if (disabled) return;
    // Touch/mobile support: escape once on tap if maxEscapes > 0 and hasn't escaped yet, else succeed
    if (escapes === 0 && maxEscapes > 0 && 'ontouchstart' in window) {
      triggerEscape();
      return;
    }
    setOffset({ x: 0, y: 0 });
    setScale(1);
    onSuccessClick();
  };

  const displayLabel =
    escapes > 0 && escapes < maxEscapes
      ? tauntLabels[(escapes - 1) % tauntLabels.length]
      : escapes >= maxEscapes
        ? `${label} (OK FINE, CLICK ME!)`
        : label;

  const variantClass =
    variant === 'red'
      ? 'gov-button-red'
      : variant === 'blue'
        ? 'gov-button-blue'
        : 'gov-button';

  return (
    <div className="relative inline-block py-2">
      <button
        type="button"
        disabled={disabled}
        onMouseEnter={triggerEscape}
        onClick={handleClick}
        style={{
          transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})`,
          transition: 'transform 160ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`${variantClass} px-5 py-2.5 font-bold text-sm sm:text-base whitespace-nowrap select-none disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      >
        {displayLabel}
      </button>
    </div>
  );
};
