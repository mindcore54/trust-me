import { useMemo } from 'react';

const COLORS = ['#FFC83D', '#FF8FA3', '#7FE0B5', '#8CCBF5', '#C3B1FF', '#FFFFFF'];

export default function Confetti({ count = 90 }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        left: Math.random() * 100,
        delay: Math.random() * 0.9,
        duration: 2.8 + Math.random() * 2.2,
        color: COLORS[i % COLORS.length],
        size: 6 + Math.random() * 7,
        rot: Math.random() * 360,
        drift: (Math.random() - 0.5) * 140,
        shape: i % 3,
      })),
    [count]
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden"
    >
      {pieces.map((p, i) => (
        <span
          key={i}
          className="confetti-piece absolute top-0"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.shape === 0 ? p.size : p.size * 0.45,
            backgroundColor: p.color,
            borderRadius: p.shape === 1 ? '999px' : '2px',
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            '--drift': `${p.drift}px`,
            '--rot': `${p.rot}deg`,
          }}
        />
      ))}
    </div>
  );
}
