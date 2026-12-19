import type { Chip as ChipType } from '../types';

interface ChipProps {
  chip: ChipType;
  disabled?: boolean;
}

export const Chip = ({ chip, disabled = false }: ChipProps) => {
  const handleClick = () => {
    if (disabled) return;
    if (chip.k === 'ai') {
      navigator.clipboard.writeText(chip.q).then(
        () => alert('Prompt disalin! Tempel di ChatGPT'),
        () => prompt('Salin prompt ini:', chip.q)
      );
    }
  };

  if (chip.k === 'ai') {
    return (
      <button
        onClick={handleClick}
        disabled={disabled}
        className="font-bold text-base px-4 py-2 rounded-full cursor-pointer transition-transform"
        style={{
          backgroundColor: 'var(--accent)',
          color: 'var(--on-accent)',
          boxShadow: '0 3px 0 var(--accent-strong)',
          opacity: disabled ? 0.5 : 1,
          cursor: disabled ? 'not-allowed' : 'pointer',
          transform: disabled ? 'none' : undefined
        }}
        onMouseEnter={(e) => { if (!disabled) e.currentTarget.style.transform = 'translateY(-2px) scale(1.05)'; }}
        onMouseLeave={(e) => { if (!disabled) e.currentTarget.style.transform = 'translateY(0) scale(1)'; }}
        onMouseDown={(e) => { if (!disabled) e.currentTarget.style.transform = 'translateY(2px) scale(1)'; }}
      >
        🤖 Salin prompt ChatGPT
      </button>
    );
  }

  const baseUrl = chip.k === 'yt'
    ? 'https://www.youtube.com/results?search_query='
    : 'https://www.google.com/search?q=';

  const label = chip.k === 'yt' ? '▶ YouTube' : '🔎 Google';

  if (disabled) {
    return (
      <span className="font-bold text-base px-4 py-2 rounded-full cursor-not-allowed opacity-50 inline-block" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
        {label}: {chip.q}
      </span>
    );
  }

  return (
    <a
      href={baseUrl + encodeURIComponent(chip.q)}
      target="_blank"
      rel="noopener noreferrer"
      className="font-bold text-base px-4 py-2 rounded-full cursor-pointer transition-transform inline-block"
      style={{
        backgroundColor: 'var(--accent)',
        color: 'var(--on-accent)',
        boxShadow: '0 3px 0 var(--accent-strong)'
      }}
      onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px) scale(1.05)'; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0) scale(1)'; }}
      onMouseDown={(e) => { e.currentTarget.style.transform = 'translateY(2px) scale(1)'; }}
    >
      {label}: {chip.q}
    </a>
  );
};