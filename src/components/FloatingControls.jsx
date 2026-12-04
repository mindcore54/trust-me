import { useEffect, useState } from 'react';
import { Maximize2, Minimize2, Volume2, VolumeX } from 'lucide-react';
import { isSoundEnabled, playTap, setSoundEnabled } from '../utils/sound';

function getFullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}

const circleBtn =
  'btn-3d-sm flex h-10 w-10 items-center justify-center rounded-full bg-ink/40 text-white ring-1 ring-white/25 backdrop-blur-md [--edge:rgba(14,8,32,0.45)]';

export default function FloatingControls() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fsSupported, setFsSupported] = useState(true);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());

  useEffect(() => {
    const el = document.documentElement;
    setFsSupported(Boolean(el.requestFullscreen || el.webkitRequestFullscreen));
    const onChange = () => setIsFullscreen(Boolean(getFullscreenElement()));
    onChange();
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange);
    };
  }, []);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setSoundEnabled(next);
  };

  const toggleFullscreen = async () => {
    playTap();
    try {
      if (!getFullscreenElement()) {
        const el = document.documentElement;
        await (el.requestFullscreen?.() ?? el.webkitRequestFullscreen?.());
      } else {
        await (document.exitFullscreen?.() ?? document.webkitExitFullscreen?.());
      }
    } catch {
      // Browser refused fullscreen
    }
  };

  return (
    <div className="fixed top-3 right-3 z-40 flex gap-2">
      <button
        type="button"
        onClick={toggleSound}
        aria-label={soundOn ? 'Silenciar sonidos' : 'Activar sonidos'}
        className={circleBtn}
      >
        {soundOn ? (
          <Volume2 className="h-4 w-4" strokeWidth={2.5} />
        ) : (
          <VolumeX className="h-4 w-4 opacity-70" strokeWidth={2.5} />
        )}
      </button>
      {fsSupported && (
        <button
          type="button"
          onClick={toggleFullscreen}
          aria-label={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
          className={circleBtn}
        >
          {isFullscreen ? (
            <Minimize2 className="h-4 w-4" strokeWidth={2.5} />
          ) : (
            <Maximize2 className="h-4 w-4" strokeWidth={2.5} />
          )}
        </button>
      )}
    </div>
  );
}
