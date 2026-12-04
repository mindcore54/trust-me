import { useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

function getFullscreenElement() {
  return (
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.msFullscreenElement ||
    null
  );
}

export default function FullscreenButton() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSupported, setIsSupported] = useState(true);

  useEffect(() => {
    const docEl = document.documentElement;
    const supported = Boolean(
      docEl.requestFullscreen ||
        docEl.webkitRequestFullscreen ||
        docEl.msRequestFullscreen
    );
    setIsSupported(supported);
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

  if (!isSupported) return null;

  const toggleFullscreen = async () => {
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
      // Ignore browser rejection if user gesture/policy restricts fullscreen
    }
  };

  return (
    <button
      type="button"
      onClick={toggleFullscreen}
      aria-label={
        isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'
      }
      title={isFullscreen ? 'Salir de pantalla completa' : 'Pantalla completa'}
      className="fixed top-3 right-3 z-40 flex h-10 w-10 items-center justify-center rounded-full bg-white/85 text-slate-900 shadow-md ring-1 ring-slate-900/10 backdrop-blur-sm transition hover:bg-white active:scale-95"
    >
      {isFullscreen ? (
        <Minimize2 className="h-4 w-4" strokeWidth={2.4} />
      ) : (
        <Maximize2 className="h-4 w-4" strokeWidth={2.4} />
      )}
    </button>
  );
}
