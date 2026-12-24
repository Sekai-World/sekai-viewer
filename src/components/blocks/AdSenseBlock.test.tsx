// @vitest-environment jsdom

import React from "react";
import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { Link, MemoryRouter } from "react-router";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import AdSenseBlock from "./AdSenseBlock";

const state = vi.hoisted(() => ({
  user: { token: "", userinfo: null as { role: string } | null },
}));
vi.mock("../../stores/root", () => ({ useRootStore: () => state }));
vi.mock("react-i18next", () => ({ useTranslation: () => ({ t: () => "Ad" }) }));

let intersect: (visible: boolean) => void;
let rootMargin: string | undefined;
const push = vi.fn();
const scripts = () =>
  document.querySelectorAll('script[src*="adsbygoogle.js"]');

beforeEach(() => {
  state.user = { token: "", userinfo: null };
  vi.stubEnv("VITE_ADSENSE_ENABLED", "true");
  vi.stubEnv("VITE_ADSENSE_CLIENT", "ca-pub-7767752375383260");
  vi.stubEnv("VITE_ADSENSE_SLOT_HOME", "7908750736");
  vi.stubEnv("VITE_ADSENSE_SLOT_ANNOUNCEMENT", "2771743585");
  vi.stubEnv("VITE_ADSENSE_SLOT_DETAIL", "8221864477");
  vi.stubGlobal("adsbygoogle", { push });
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(
        notify: (entries: { isIntersecting: boolean }[]) => void,
        options?: IntersectionObserverInit
      ) {
        rootMargin = options?.rootMargin;
        intersect = (isIntersecting) => notify([{ isIntersecting }]);
      }
      observe = vi.fn();
      disconnect = vi.fn();
    }
  );
});

afterEach(() => {
  cleanup();
  scripts().forEach((script) => script.remove());
  push.mockReset();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it.each(["translator", "developer", "patron", null])(
  "skips exempt or pending role %s",
  (role) => {
    state.user = { token: "pending", userinfo: role ? { role } : null };
    const { container } = render(
      <MemoryRouter>
        <AdSenseBlock place="home" />
      </MemoryRouter>
    );
    expect(container.firstChild).toBeNull();
    expect(scripts()).toHaveLength(0);
  }
);

it.each([
  ["VITE_ADSENSE_ENABLED", "false"],
  ["VITE_ADSENSE_SLOT_HOME", ""],
  ["VITE_ADSENSE_CLIENT", "invalid"],
])("fails closed for %s", (key, value) => {
  vi.stubEnv(key, value);
  const { container } = render(
    <MemoryRouter>
      <AdSenseBlock place="home" />
    </MemoryRouter>
  );
  expect(container.firstChild).toBeNull();
});

it("preloads once within 200px and shares the script across detail routes", async () => {
  const { container, getByText } = render(
    <MemoryRouter initialEntries={["/card/1"]}>
      <AdSenseBlock place="detail" />
      <Link to="/card/2">Next</Link>
    </MemoryRouter>
  );
  const first = container.querySelector("ins");
  expect(first?.dataset.adSlot).toBe("8221864477");
  expect(rootMargin).toBe("200px 0px");
  intersect(false);
  expect(push).not.toHaveBeenCalled();
  expect(scripts()).toHaveLength(0);
  intersect(true);
  intersect(true);
  expect(push).toHaveBeenCalledTimes(1);
  fireEvent.click(getByText("Next"));
  await waitFor(() => expect(container.querySelector("ins")).not.toBe(first));
  intersect(true);
  expect(push).toHaveBeenCalledTimes(2);
  expect(scripts()).toHaveLength(1);
});

it("reserves a compact banner and collapses it if the script is blocked", () => {
  const { container } = render(
    <MemoryRouter>
      <AdSenseBlock place="home" />
    </MemoryRouter>
  );
  const unit = container.querySelector("ins")!;
  const banner = getComputedStyle(unit.parentElement!);
  expect(banner.width).toBe("100%");
  expect(banner.maxWidth).toBe("728px");
  expect(banner.marginTop).toBe("16px");
  expect(banner.marginBottom).toBe("8px");
  expect(unit.dataset.adFormat).toBeUndefined();
  expect(unit.dataset.fullWidthResponsive).toBeUndefined();
  expect(getComputedStyle(unit).height).toBe("90px");
  intersect(true);
  fireEvent.error(scripts()[0]);
  expect(unit.parentElement?.hidden).toBe(true);
});

it("ignores late visibility after unmount", () => {
  const { unmount } = render(
    <MemoryRouter>
      <AdSenseBlock place="announcement" />
    </MemoryRouter>
  );
  unmount();
  intersect(true);
  expect(push).not.toHaveBeenCalled();
});
