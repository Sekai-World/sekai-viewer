const isDownloadableHref = (url: string) => {
  if (url.startsWith("data:") || url.startsWith("blob:")) return true;
  try {
    return new URL(url, window.location.href).origin === window.location.origin;
  } catch {
    return false;
  }
};

/**
 * Saves a Blob, or the file at a URL, as `filename`.
 *
 * Browsers ignore `download` on cross-origin links, so a remote URL is
 * fetched first. If that fails (for example without CORS), the URL opens in
 * a new tab instead, as file-saver did.
 */
export async function saveFile(data: Blob | string, filename: string) {
  let blob: Blob | undefined;
  if (typeof data !== "string") blob = data;
  else if (!isDownloadableHref(data)) {
    try {
      const response = await fetch(data);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      blob = await response.blob();
    } catch {
      window.open(data, "_blank", "noopener");
      return;
    }
  }

  const href = blob ? URL.createObjectURL(blob) : (data as string);
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Revoke later: some browsers start the download after click() returns.
  if (blob) setTimeout(() => URL.revokeObjectURL(href), 40_000);
}
