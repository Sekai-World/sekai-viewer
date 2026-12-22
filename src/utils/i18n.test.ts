// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

// i18next-fetch-backend reads the global fetch once, when it is imported.
const fetchMock = vi.fn(async () => new Response("{}"));
vi.stubGlobal("fetch", fetchMock);

async function initWith(languages: string[], cached?: string) {
  localStorage.clear();
  if (cached) localStorage.setItem("i18nextLng", cached);
  vi.spyOn(navigator, "languages", "get").mockReturnValue(languages);
  fetchMock.mockClear();

  vi.resetModules();
  const { default: i18n } = await import("i18next");
  const { assetI18n, initGlobalI18n } = await import("./i18n");
  await initGlobalI18n();
  await vi.waitFor(() => {
    expect(i18n.isInitialized && assetI18n.isInitialized).toBe(true);
  });

  const requestedLngs = new Set(
    fetchMock.mock.calls.map(
      (call: unknown[]) => String(call[0]).split("/").slice(-2)[0]
    )
  );
  return { assetI18n, i18n, requestedLngs };
}

describe("initGlobalI18n language detection", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    [["ko-KR"], "ko"],
    [["ko-KR", "en-US", "en"], "ko"],
    [["ja-JP"], "ja"],
    [["en-US"], "en"],
    [["zh-TW"], "zh-TW"],
    [["zh-CN"], "zh-CN"],
    [["pt-BR"], "pt-BR"],
  ])("resolves %j to %s for both instances", async (languages, expected) => {
    const { assetI18n, i18n, requestedLngs } = await initWith(languages);

    expect(i18n.language).toBe(expected);
    expect(assetI18n.language).toBe(expected);
    // Only the resolved language and the fallbacks (en for UI, ja for assets)
    // are requested, never a regional tag without its own folder.
    expect(requestedLngs).toContain(expected);
    expect([...requestedLngs].sort()).toEqual(
      [...new Set([expected, "en", "ja"])].sort()
    );
    expect(localStorage.getItem("i18nextLng")).toBe(expected);
  });

  it("replaces a cached ko-KR with ko", async () => {
    const { assetI18n, i18n } = await initWith(["ko-KR"], "ko-KR");

    expect(i18n.language).toBe("ko");
    expect(assetI18n.language).toBe("ko");
    expect(localStorage.getItem("i18nextLng")).toBe("ko");
  });

  it.each(["ko", "zh-TW", "pt-BR", "ca_ES", "vi_VN"])(
    "keeps %s when it is chosen in Settings",
    async (code) => {
      const { assetI18n, i18n } = await initWith(["en-US"]);

      await i18n.changeLanguage(code);
      await assetI18n.changeLanguage(code);

      expect(i18n.language).toBe(code);
      expect(assetI18n.language).toBe(code);
      expect(localStorage.getItem("i18nextLng")).toBe(code);
    }
  );
});
