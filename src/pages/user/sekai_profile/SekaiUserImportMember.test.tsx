// @vitest-environment jsdom

import React from "react";
import {
  act,
  cleanup,
  fireEvent,
  render,
  waitFor,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import axios from "axios";
import type { ICardInfo } from "../../../types.d";

// Synthetic screenshot: a white background with two rows of two card
// thumbnails. Each card is marked only by a short dark bar at its top and
// bottom, which is all the detection in the component needs to see.
const CARD_ROW_TOPS = [40, 160];
const CARD_COLUMNS = [40, 190];
const CARD_WIDTH = 100;
const WHITE = 0xffffffff;
const DARK = 0x000000ff;

function syntheticPixel(x: number, y: number): number {
  for (const top of CARD_ROW_TOPS) {
    const inBar = (barTop: number) => y >= barTop && y < barTop + 10;
    for (const left of CARD_COLUMNS) {
      if (x < left || x >= left + CARD_WIDTH) continue;
      if (inBar(top) || inBar(top + 60)) return DARK;
    }
  }
  return WHITE;
}

vi.mock("marvinj-ts", () => {
  class MarvinImage {
    width: number;
    height: number;
    data: Uint8ClampedArray;
    pixel: (x: number, y: number) => number = () => 0xffffffff;

    constructor(width = 0, height = 0) {
      this.width = width;
      this.height = height;
      this.data = new Uint8ClampedArray(Math.max(width * height * 4, 16384));
    }
    load(_src: string, callback: () => void) {
      this.width = 300;
      this.height = 300;
      this.pixel = syntheticPixel;
      callback();
    }
    clone() {
      const copy = new MarvinImage(this.width, this.height);
      copy.pixel = this.pixel;
      return copy;
    }
    getWidth() {
      return this.width;
    }
    getHeight() {
      return this.height;
    }
    getIntColor(x: number, y: number) {
      return this.pixel(x, y);
    }
    loadImageData() {
      return {
        data: this.data,
        width: this.width,
        height: this.height,
      };
    }
  }
  class MarvinSegment {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    width: number;
    height: number;
    constructor(x1: number, y1: number, width: number, height: number) {
      this.x1 = x1;
      this.y1 = y1;
      this.x2 = x1;
      this.y2 = y1;
      this.width = width;
      this.height = height;
    }
  }
  const noop = () => {};
  const Marvin = {
    grayScale: noop,
    crop: noop,
    blackAndWhite: noop,
    invertColors: noop,
    scale: noop,
  };
  return { Marvin, MarvinImage, MarvinSegment };
});

vi.mock("tesseract.js", () => ({ createWorker: vi.fn() }));

vi.mock("axios", () => ({
  default: {
    // No known character hashes: every detected card is unmatched.
    get: vi.fn(async () => ({ data: [] })),
  },
}));

vi.mock("../../../stores/root", () => ({
  useRootStore: () => ({
    jwtToken: "",
    region: "jp",
    sekai: {
      sekaiCardTeamMap: new Map(),
      setSekaiCardTeam: vi.fn(),
    },
  }),
}));

vi.mock("../../../utils/apiClient", () => ({
  useStrapi: () => ({ putSekaiCards: vi.fn() }),
}));

vi.mock("../../../utils", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../../../utils")>();
  const cards = [
    {
      id: 1,
      assetbundleName: "chara_a",
      cardRarityType: "rarity_3",
    },
  ] as unknown as ICardInfo[];
  return {
    ...actual,
    useCachedData: () => [cards],
    useAlertSnackbar: () => ({ showError: vi.fn(), showSuccess: vi.fn() }),
  };
});

import SekaiUserImportMember from "./SekaiUserImportMember";

describe("SekaiUserImportMember", () => {
  afterEach(cleanup);

  it("finishes importing when a detected card matches no known card", async () => {
    const { container } = render(<SekaiUserImportMember />);
    const input = container.querySelector<HTMLInputElement>(
      "#upload-member-button"
    )!;
    expect(input.disabled).toBe(false);

    const file = new File(["png"], "cards.png", { type: "image/png" });
    const fileList = { length: 1, 0: file, item: () => file };
    await act(async () => {
      fireEvent.change(input, { target: { files: fileList } });
    });

    // The image callback reaches the character-hash lookup once the file is read.
    await waitFor(() => expect(axios.get).toHaveBeenCalled());
    // Before the fix, the card with no match throws inside the image
    // callback, so the upload never leaves the uploading state.
    await waitFor(() => expect(input.disabled).toBe(false));
  });
});
