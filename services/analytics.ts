// Simple wrapper for Analytics events
// This prevents errors if the ad blockers block GA/Pixel scripts

export const trackEvent = (eventName: string, params: Record<string, any> = {}) => {
  try {
    // Log to console in development
    console.log(`[Analytics] ${eventName}`, params);

    // 1. Google Analytics 4
    // @ts-ignore
    if (window.gtag) {
      // @ts-ignore
      window.gtag('event', eventName, params);
    }

    // 2. Meta Pixel (Facebook)
    // Standard events mapping
    // @ts-ignore
    if (window.fbq) {
        let fbEvent = 'CustomEvent';
        if (eventName === 'start_booth') fbEvent = 'InitiateCheckout'; // Or 'ViewContent'
        if (eventName === 'download_image') fbEvent = 'CompleteRegistration'; // Treat download as conversion

        // @ts-ignore
        window.fbq('track', fbEvent, { content_name: eventName, ...params });
    }

  } catch (e) {
    console.warn('Analytics tracking failed', e);
  }
};