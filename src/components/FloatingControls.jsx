import { useEffect, useState } from 'react';
import { Maximize2, Minimize2, Volume2, VolumeX } from 'lucide-react';
import { isSoundEnabled, playTap, setSoundEnabled } from '../utils/sound';

function getFullscreenElement() {
  return (
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.msFullscreenElement ||
    null
  );
}

export default function FloatingControls({ darkSurface = false }) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fsSupported, setFsSupported] = useState(true);
  const [soundOn, setSoundOn] = useState(() => isSoundEnabled());

  useEffect(() => {
    const docEl = document.documentElement;
    const supported = Boolean(
      docEl.requestFullscreen ||
        docEl.webkitRequestFullscreen ||
        docEl.msRequestFullscreen
    );
    setFsSupported(supported);
    setIsFullscreen(Boolean(getFullscreenElement()));

    const handleChange = () => {
      setIsFullscreen(Boolean(getFullscreenElement()));
    };

    document.addEventListener('fullscreenchange', handleChange);
    document.addEventListener('webkitfullscreenchange', handleChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleChange);
      document.removeEventListener('webkitfullscreenchange', handleChange);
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
        const docEl = document.documentElement;
        if (docEl.requestFullscreen) {
          await docEl.requestFullscreen();
        } else if (docEl.webkitRequestFullscreen) {
          await docEl.webkitRequestFullscreen();
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          await document.webkitExitFullscreen();
        }
      }
    } catch {
      // Ignore browser policy errors
    }
  };

  const pillSurface = darkSurface
    ? 'bg-stone-900/80 text-stone-100 ring-white/12 shadow-lg shadow-black/30'
    : 'bg-[#FFFCF8]/85 text-stone-800 ring-stone-900/10 shadow-sm shadow-stone-900/5';

  const btnHover = darkSurface
    ? 'hover:bg-white/10 active:scale-90'
    : 'hover:bg-stone-900/5 active:scale-90';

  const dividerClass = darkSurface ? 'bg-white/12' : 'bg-stone-900/10';

  return (
    <div
      className={`fixed top-3 right-3 z-40 flex items-center rounded-full p-1 ring-1 backdrop-blur-md transition-colors duration-500 ${pillSurface}`}
    >
      <button
        type="button"
        onClick={toggleSound}
        aria-label={soundOn ? 'Silenciar sonidos' : 'Activar sonidos'}
        title={soundOn ? 'Silenciar sonidos' : 'Activar sonidos'}
        className={`flex h-8 w-8 items-center justify-center rounded-full transition ${btnHover}`}
      >
        {soundOn ? (
          <Volume2 className="h-3.5 w-3.5" strokeWidth={2.2} />
        ) : (
          <VolumeX className="h-3.5 w-3.5 opacity-55" strokeWidth={2.2} />
        )}
      </button>

      {fsSupported && (
        <>
          <span className={`mx-0.5 h-4 w-px ${dividerClass}`} />
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={
              isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'
            }
            title={
              isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'
            }
            className={`flex h-8 w-8 items-center justify-center rounded-full transition ${btnHover}`}
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" strokeWidth={2.2} />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" strokeWidth={2.2} />
            )}
          </button>
        </>
      )}
    </div>
  );
}
