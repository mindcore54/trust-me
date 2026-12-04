/**
 * Shared playful-but-polished UI primitives.
 */

export function Avatar({ player, size = 44, className = '', style = {} }) {
  if (!player) return null;
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full select-none ${className}`}
      style={{
        width: size,
        height: size,
        backgroundColor: player.color,
        fontSize: Math.round(size * 0.54),
        boxShadow: `inset 0 -${Math.max(2, Math.round(size * 0.07))}px 0 rgba(20,10,50,0.12)`,
        ...style,
      }}
      aria-hidden="true"
    >
      <span className="leading-none" style={{ transform: 'translateY(1px)' }}>
        {player.emoji}
      </span>
    </span>
  );
}

const BUTTON_VARIANTS = {
  sun: 'bg-sun text-ink [--edge:#D99A1E] hover:brightness-[1.03]',
  white: 'bg-white text-ink [--edge:#D7D1EA]',
  ink: 'bg-ink text-white [--edge:#0E0820]',
  ghost: 'bg-white/12 text-white [--edge:rgba(0,0,0,0.25)] backdrop-blur-sm',
};

const BUTTON_SIZES = {
  lg: 'h-[60px] px-6 text-[20px] rounded-2xl',
  md: 'h-[52px] px-5 text-[17px] rounded-2xl',
  sm: 'h-11 px-4 text-[15px] rounded-xl',
};

export function GameButton({
  variant = 'sun',
  size = 'lg',
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type="button"
      className={`btn-3d font-display flex w-full items-center justify-center gap-2.5 font-semibold tracking-wide disabled:bg-white/20 disabled:text-white/75 disabled:[--edge:rgba(0,0,0,0.18)] ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

const PILL_TONES = {
  glass: 'bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-sm',
  white: 'bg-white text-ink shadow-[0_3px_0_rgba(20,10,50,0.15)]',
  sun: 'bg-sun text-ink shadow-[0_3px_0_#D99A1E]',
  ink: 'bg-ink text-sun shadow-[0_3px_0_#0E0820]',
};

export function Pill({ tone = 'glass', className = '', children }) {
  return (
    <span
      className={`font-display inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[13px] font-semibold tracking-wide ${PILL_TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
