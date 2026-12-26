declare global {
  interface Window {
    umami?: {
      track: (eventName: string, eventData?: Record<string, string | number | boolean>) => void;
    };
  }
}

function trackEvent(
  eventName: string,
  eventData?: Record<string, string | number | boolean>
): void {
  if (typeof window !== 'undefined' && window.umami) {
    window.umami.track(eventName, eventData);
  }
}

export function trackClick(elementName: string, elementType = 'button'): void {
  trackEvent('click', {
    element: elementName,
    type: elementType,
    timestamp: new Date().toISOString(),
  });
}
