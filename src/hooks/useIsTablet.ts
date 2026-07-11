import { useEffect, useState } from 'react';

function checkIsTablet(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return (
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(hover: none)').matches
  );
}

/** True on touch / coarse-pointer devices (tablets, phones). */
export function useIsTablet(): boolean {
  const [isTablet, setIsTablet] = useState(false);

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)');
    const noHover = window.matchMedia('(hover: none)');

    const update = () => setIsTablet(checkIsTablet());
    update();

    coarse.addEventListener('change', update);
    noHover.addEventListener('change', update);
    return () => {
      coarse.removeEventListener('change', update);
      noHover.removeEventListener('change', update);
    };
  }, []);

  return isTablet;
}
