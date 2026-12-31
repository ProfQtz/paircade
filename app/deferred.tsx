import { useEffect, useState, type ReactNode } from 'react';
import { LoaderCircle } from 'lucide-react';

// A single request can serve the game preview, the active match and every subsequent
// round. Keep only code here, never a player's answers, turn or room state.
export function deferred<T extends object>(load: () => Promise<T>) {
  let request: Promise<T> | undefined;
  let loaded: T | undefined;

  function start() {
    return (request ??= load().then(
      (module) => (loaded = module),
      (error) => {
        request = undefined;
        throw error;
      },
    ));
  }

  function Ready({ subject, children }: { subject: string; children: (module: T) => ReactNode }) {
    const [module, setModule] = useState(() => loaded);
    const [failed, fail] = useState(false);
    useEffect(() => {
      if (module || failed) return;
      let live = true;
      start().then(
        (value) => {
          if (live) setModule(() => value);
        },
        () => {
          if (live) fail(true);
        },
      );
      return () => {
        live = false;
      };
    }, [module, failed]);
    if (module) return children(module);
    return failed ? (
      <div role="alert" className="restoring">
        <p>Couldn’t load {subject}. Check your connection and try again.</p>
        <button type="button" className="btn purple" onClick={() => fail(false)}>
          Try again
        </button>
      </div>
    ) : (
      <div role="status" className="restoring">
        <LoaderCircle size={22} className="spin" />
        Loading {subject}…
      </div>
    );
  }

  // A failed speculative request mustn't prevent a later attempt from the actual screen.
  return {
    Ready,
    preload: () => start().catch(() => undefined),
  };
}
