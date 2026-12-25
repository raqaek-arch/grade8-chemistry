import { useEffect } from 'react';

/** Sets <html data-world="w1|w2|w3"> so accents + ambient glows follow the current world. */
export function useWorldTheme(wid) {
  useEffect(() => {
    const el = document.documentElement;
    if (wid) el.setAttribute('data-world', wid);
    else el.removeAttribute('data-world');
    return () => el.removeAttribute('data-world');
  }, [wid]);
}
