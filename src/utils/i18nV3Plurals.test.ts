import i18next from "i18next";
import { describe, expect, it } from "vitest";
import { convertV3Plurals, parseWithV3Plurals } from "./i18nV3Plurals";

// Shaped like sekai-i18n's v3 plural keys (music.json, card.json).
const files: Record<string, Record<string, unknown>> = {
  en: { vocal: "Vocal", vocal_plural: "Vocals", vocalType: "Vocal Type" },
  de: { vocal: "Gesang", vocal_plural: "Gesänge" },
  cs: { vocal: "Zpěvák", vocal_plural: "Zpěváci" },
  ru: { vocal: "Вокалист", vocal_plural: "Вокалисты" },
  ja: { vocal: "歌唱", vocal_plural: "歌唱" },
  ko: { vocal: "사이드 스토리", vocal_plural: "사이드 스토리들" },
};

function tFor(lng: string) {
  const i18n = i18next.createInstance();
  void i18n.init({
    lng,
    fallbackLng: false,
    initAsync: false,
    resources: {
      [lng]: { music: convertV3Plurals(files[lng], lng) },
    },
  });
  return (count: number) => i18n.t("music:vocal", { count });
}

describe("convertV3Plurals", () => {
  it("shows the singular for one and the plural for more", () => {
    expect(tFor("en")(1)).toBe("Vocal");
    expect(tFor("en")(2)).toBe("Vocals");
    expect(tFor("de")(5)).toBe("Gesänge");
  });

  it("keeps the singular for plural forms with no v3 key", () => {
    // cs: 2-4 is "few", which v3 files never had; 5 is "other".
    expect(tFor("cs")(3)).toBe("Zpěvák");
    expect(tFor("cs")(5)).toBe("Zpěváci");
    // ru: 5 is "many".
    expect(tFor("ru")(5)).toBe("Вокалист");
    expect(tFor("ru")(1)).toBe("Вокалист");
  });

  it("always shows the singular key in languages without plurals", () => {
    expect(tFor("ko")(1)).toBe("사이드 스토리");
    expect(tFor("ko")(3)).toBe("사이드 스토리");
    expect(tFor("ja")(3)).toBe("歌唱");
  });

  it("leaves other keys and nested objects alone", () => {
    expect(
      convertV3Plurals(
        { a: "x", nested: { item: "Item", item_plural: "Items" }, list: ["1"] },
        "en"
      )
    ).toEqual({
      a: "x",
      nested: { item: "Item", item_one: "Item", item_other: "Items" },
      list: ["1"],
    });
  });
});

describe("parseWithV3Plurals", () => {
  it("takes the language from the load URL", () => {
    const data = JSON.stringify(files.ko);
    expect(
      parseWithV3Plurals(data, "https://i18n-json.sekai.best/ko/music.json")
    ).toEqual({ vocal: "사이드 스토리" });
    expect(
      parseWithV3Plurals(
        JSON.stringify(files.en),
        "https://i18n-json.sekai.best/en/music.json"
      )
    ).toMatchObject({ vocal_one: "Vocal", vocal_other: "Vocals" });
  });

  it("parses without converting when there is no URL", () => {
    expect(parseWithV3Plurals('{"a_plural":"b"}')).toEqual({ a_plural: "b" });
  });
});
