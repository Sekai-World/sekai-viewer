import { afterEach, expect, it, vi } from "vitest";

vi.mock("workbox-core", () => ({ clientsClaim: vi.fn() }));
vi.mock("workbox-precaching", () => ({
  cleanupOutdatedCaches: vi.fn(),
  precacheAndRoute: vi.fn(),
  createHandlerBoundToURL: vi.fn(),
}));
vi.mock("workbox-routing", () => ({ registerRoute: vi.fn() }));
vi.mock("workbox-strategies", () => ({
  CacheFirst: class {},
  NetworkFirst: class {},
  StaleWhileRevalidate: class {},
}));
vi.mock("workbox-cacheable-response", () => ({
  CacheableResponsePlugin: class {},
}));
vi.mock("workbox-expiration", () => ({ ExpirationPlugin: class {} }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

it.each([
  [null, 0],
  ["/service-worker.js", 0],
  ["/other/sw.js", 0],
  ["/sw.js", 1],
] as const)(
  "only takes over Classic immediately (active: %s)",
  async (path, count) => {
    const origin = "https://old.example.org";
    const worker = new EventTarget();
    const skipWaiting = vi.fn(async () => {});
    const waitUntil = vi.fn();
    vi.stubGlobal(
      "self",
      Object.assign(worker, {
        location: { origin },
        registration: { active: path && { scriptURL: origin + path } },
        skipWaiting,
      })
    );
    vi.stubGlobal("addEventListener", worker.addEventListener.bind(worker));
    await import("./service-worker");
    worker.dispatchEvent(Object.assign(new Event("install"), { waitUntil }));
    expect(skipWaiting).toHaveBeenCalledTimes(count);
    expect(waitUntil).toHaveBeenCalledTimes(count);
  }
);
