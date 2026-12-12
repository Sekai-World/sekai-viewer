declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

/** Loads Google Tag Manager the way its install snippet does. */
export function initGoogleTagManager(gtmId: string) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
  document.head.insertBefore(script, document.head.firstChild);
}
