import {useEffect, useState} from 'react';

// Prefer lighter effects on touch-first hardware, including Android tablets,
// and on narrow windows. Resizing or connecting a pointer updates the mode.
export const TOUCH_PERFORMANCE_QUERY = '(pointer: coarse), (hover: none), (max-width: 760px)';

export function useTouchPerformance() {
  const [light, setLight] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia(TOUCH_PERFORMANCE_QUERY).matches
  );
  useEffect(() => {
    const media = window.matchMedia(TOUCH_PERFORMANCE_QUERY);
    const sync = () => setLight(media.matches);
    sync();
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', sync);
      return () => media.removeEventListener('change', sync);
    }
    media.addListener(sync);
    return () => media.removeListener(sync);
  }, []);
  return light;
}
