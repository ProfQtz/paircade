'use client';
import { useEffect, useRef, useState } from 'react';
import { Maximize, Minimize } from 'lucide-react';

export function GameSize() {
  const [expanded, setExpanded] = useState(false);
  const requested = useRef(false);

  function restore() {
    setExpanded(false);
    if (requested.current && document.fullscreenElement === document.documentElement) {
      void document.exitFullscreen().catch(() => {});
    }
    requested.current = false;
  }

  useEffect(() => {
    const onChange = () => {
      // Escape, browser controls and changing tabs can all exit native full screen.
      if (requested.current && !document.fullscreenElement) restore();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('dialog[open]')) restore();
    };
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('keydown', onKey);
      if (requested.current && document.fullscreenElement === document.documentElement) {
        void document.exitFullscreen().catch(() => {});
      }
      requested.current = false;
    };
  }, []);

  async function expand() {
    setExpanded(true);
    if (!document.fullscreenEnabled || document.fullscreenElement) return;
    requested.current = true;
    try {
      await document.documentElement.requestFullscreen();
      // The player may already have returned to the lobby.
      if (!requested.current && document.fullscreenElement === document.documentElement)
        await document.exitFullscreen();
    } catch {
      // In an embed without full screen permission, keep the compact in-page layout.
      requested.current = false;
    }
  }

  return (
    <button
      className="expandGame"
      title={expanded ? 'Restore game size (Esc)' : 'Expand game'}
      aria-label={expanded ? 'Restore game size' : 'Expand game'}
      onClick={expanded ? restore : expand}
      data-expanded={expanded}
    >
      {expanded ? <Minimize size={17} /> : <Maximize size={17} />}
      <span>{expanded ? 'Restore' : 'Expand'}</span>
    </button>
  );
}
