import { useEffect, useRef, useState } from 'react';

interface UseIntersectionObserverOptions {
  /** Visibility threshold 0–1. Default 0.25 */
  threshold?: number;
  /** Disconnect after first intersection (for one-shot animations). Default true */
  once?: boolean;
}

/**
 * Hook for triggering animations when element enters viewport.
 * Replaces duplicated IntersectionObserver logic across sections.
 */
export function useIntersectionObserver<T extends HTMLElement>({
  threshold = 0.25,
  once = true,
}: UseIntersectionObserverOptions = {}): [React.RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setIsVisible(true);
        if (once) observer.disconnect();
      },
      { threshold }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold, once]);

  return [ref, isVisible];
}
