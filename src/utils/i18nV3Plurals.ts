type Resources = { [key: string]: unknown };

const V3_PLURAL_SUFFIX = "_plural";

function hasOneCategory(lng: string) {
  try {
    return new Intl.PluralRules(lng.replace(/_/g, "-"))
      .resolvedOptions()
      .pluralCategories.includes("one");
  } catch {
    return true;
  }
}

function convert(node: Resources, hasOne: boolean): Resources {
  const out: Resources = {};
  for (const [key, value] of Object.entries(node)) {
    if (value && typeof value === "object" && !Array.isArray(value)) {
      out[key] = convert(value as Resources, hasOne);
      continue;
    }
    if (!key.endsWith(V3_PLURAL_SUFFIX)) {
      out[key] = value;
      continue;
    }
    // A language with no "one" form (ja, ko, zh, ...) always showed the
    // singular key under i18next 20, so drop the plural there.
    if (!hasOne) continue;
    const base = key.slice(0, -V3_PLURAL_SUFFIX.length);
    if (!(`${base}_other` in node)) out[`${base}_other`] = value;
    if (typeof node[base] === "string" && !(`${base}_one` in node))
      out[`${base}_one`] = node[base];
  }
  return out;
}

/**
 * The translations on sekai-i18n use i18next's v3 plural keys (`key` and
 * `key_plural`), which i18next 24 and later no longer read. Rename them to v4
 * keys (`key_one`, `key_other`) as a file loads, keeping `key` as the fallback
 * for the other plural forms.
 */
export function convertV3Plurals(resources: Resources, lng: string): Resources {
  return convert(resources, hasOneCategory(lng));
}

/** `parse` for i18next-fetch-backend with a `.../{{lng}}/{{ns}}.json` loadPath. */
export function parseWithV3Plurals(data: string, url?: unknown): Resources {
  const resources = JSON.parse(data) as Resources;
  if (typeof url !== "string") return resources;
  const lng = new URL(url, "http://localhost").pathname.split("/").at(-2);
  return lng ? convertV3Plurals(resources, lng) : resources;
}
