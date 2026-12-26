export function throttle<T extends (...args: unknown[]) => void>(func: T, delay: number) {
  let lastCall = 0;
  let timeout: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    const now = Date.now();
    const timeRemaining = delay - (now - lastCall);

    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }

    if (timeRemaining <= 0) {
      lastCall = now;
      func(...args);
    } else {
      timeout = setTimeout(() => {
        lastCall = Date.now();
        func(...args);
        timeout = null;
      }, timeRemaining);
    }
  };
}
