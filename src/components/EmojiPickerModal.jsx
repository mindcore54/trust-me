import { useEffect } from 'react';
import { X } from 'lucide-react';
import { AVATAR_EMOJIS } from '../utils/scoring';
import { playTap } from '../utils/sound';

export default function EmojiPickerModal({
  title,
  currentEmoji,
  avatarColor,
  usedByOthers = new Set(),
  onSelect,
  onClose,
}) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 px-4 backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="card animate-pop w-full max-w-sm rounded-3xl p-5 text-ink"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-2xl"
              style={{
                backgroundColor: avatarColor,
                boxShadow: 'inset 0 -3px 0 rgba(20,10,50,0.12)',
              }}
            >
              {currentEmoji}
            </span>
            <div>
              <h3 className="font-display text-lg leading-tight font-bold">
                {title}
              </h3>
              <p className="text-xs font-bold text-ink-soft">
                Elige tu personaje
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playTap();
              onClose();
            }}
            aria-label="Cerrar selector"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-mist text-ink-soft transition active:scale-90"
          >
            <X className="h-4 w-4" strokeWidth={3} />
          </button>
        </div>

        <div className="grid grid-cols-6 gap-2">
          {AVATAR_EMOJIS.map((emoji) => {
            const selected = emoji === currentEmoji;
            const taken = !selected && usedByOthers.has(emoji);
            return (
              <button
                key={emoji}
                type="button"
                onClick={() => onSelect(emoji)}
                aria-label={`Elegir ${emoji}`}
                aria-pressed={selected}
                className={`flex h-12 items-center justify-center rounded-2xl text-2xl transition active:scale-90 ${
                  selected
                    ? 'btn-3d-sm bg-sun ring-2 ring-ink [--edge:#D99A1E]'
                    : taken
                      ? 'bg-mist/60 opacity-45 hover:opacity-80'
                      : 'bg-mist hover:bg-line/70'
                }`}
              >
                <span className="leading-none">{emoji}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
