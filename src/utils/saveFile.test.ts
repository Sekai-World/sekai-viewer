// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { saveFile } from "./saveFile";

describe("saveFile", () => {
  let clicked: { href: string; download: string }[];

  beforeEach(() => {
    clicked = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      clicked.push({ href: this.href, download: this.download });
    });
    URL.createObjectURL = vi.fn(() => "blob:http://localhost/1");
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("downloads a Blob through an object URL", async () => {
    await saveFile(new Blob(["x"]), "a.txt");
    expect(clicked).toEqual([
      { href: "blob:http://localhost/1", download: "a.txt" },
    ]);
  });

  it("links a same-origin or data URL directly", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await saveFile("data:image/png;base64,AAAA", "b.png");
    await saveFile("/images/c.png", "c.png");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(clicked.map((c) => c.download)).toEqual(["b.png", "c.png"]);
  });

  it("fetches a cross-origin URL and saves it as a Blob", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("data", { status: 200 }))
    );
    await saveFile("https://storage.example.com/d.mp3", "d.mp3");
    expect(clicked).toEqual([
      { href: "blob:http://localhost/1", download: "d.mp3" },
    ]);
  });

  it("opens a cross-origin URL in a new tab when it cannot be fetched", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Promise.reject(new TypeError()))
    );
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    await saveFile("https://storage.example.com/e.mp3", "e.mp3");
    expect(open).toHaveBeenCalledWith(
      "https://storage.example.com/e.mp3",
      "_blank",
      "noopener"
    );
    expect(clicked).toEqual([]);
  });
});
