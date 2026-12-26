import { parseBuffer, updateBuffer } from "music-metadata";
import { describe, expect, it } from "vitest";
import { IMusicInfo } from "../types";
import { addFlacTags, addID3Tags } from "./audioTags";

const music: IMusicInfo = {
  id: 1,
  seq: 1,
  releaseConditionId: 0,
  categories: [],
  title: "Test Music",
  pronunciation: "",
  creatorArtistId: 0,
  lyricist: "Lyricist",
  composer: "Composer",
  arranger: "Arranger",
  dancerCount: 0,
  selfDancerPosition: 0,
  assetbundleName: "test_music",
  publishedAt: 0,
  fillerSec: 0,
};

function readSynchsafeSize(buffer: Uint8Array, offset: number): number {
  return (
    (buffer[offset] << 21) |
    (buffer[offset + 1] << 14) |
    (buffer[offset + 2] << 7) |
    buffer[offset + 3]
  );
}

function readFrameSize(buffer: Uint8Array, offset: number): number {
  return (
    (buffer[offset] << 24) |
    (buffer[offset + 1] << 16) |
    (buffer[offset + 2] << 8) |
    buffer[offset + 3]
  );
}

function readAscii(buffer: Uint8Array, offset: number, length: number): string {
  return String.fromCharCode(...buffer.subarray(offset, offset + length));
}

function getFrames(buffer: Uint8Array): Map<string, Uint8Array> {
  const tagEnd = 10 + readSynchsafeSize(buffer, 6);
  const frames = new Map<string, Uint8Array>();
  let offset = 10;

  while (offset + 10 <= tagEnd) {
    const id = readAscii(buffer, offset, 4);
    const size = readFrameSize(buffer, offset + 4);
    if (!id.trim() || size === 0) break;

    frames.set(id, buffer.subarray(offset + 10, offset + 10 + size));
    offset += 10 + size;
  }

  return frames;
}

function makePngCover(): Uint8Array<ArrayBuffer> {
  const png = new Uint8Array(26);
  png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  png.set([0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52], 8);
  png.set([0, 0, 2, 0xe4, 0, 0, 2, 0xe3, 8, 6], 16);
  return png;
}

describe("addID3Tags", () => {
  it("writes text metadata and PNG cover art", async () => {
    const source = new Uint8Array([0xff, 0xfb, 0x90, 0x64]).buffer;
    const pngCover = makePngCover().buffer;

    const tagged = new Uint8Array(
      await (await addID3Tags(source, music, ["Miku"], pngCover)).arrayBuffer()
    );
    const frames = getFrames(tagged);
    const coverFrame = frames.get("APIC");

    expect(readAscii(tagged, 0, 3)).toBe("ID3");
    expect(frames.has("TIT2")).toBe(true);
    expect(frames.has("TPE1")).toBe(true);
    expect(frames.has("TCOM")).toBe(true);
    expect(frames.has("TEXT")).toBe(true);
    expect(coverFrame).toBeDefined();
    expect(readAscii(coverFrame!, 1, 9)).toBe("image/png");
    expect(coverFrame![11]).toBe(3);
    expect(Array.from(coverFrame!)).toEqual(
      expect.arrayContaining(Array.from(new Uint8Array(pngCover)))
    );
  });

  it("keeps a slash in a name and skips a cover which is not an image", async () => {
    const source = new Uint8Array([0xff, 0xfb, 0x90, 0x64]).buffer;
    const errorPage = new TextEncoder().encode("<Error/>").buffer;

    const tagged = new Uint8Array(
      await (
        await addID3Tags(
          source,
          { ...music, composer: "A / B" },
          ["Miku", "Rin"],
          errorPage
        )
      ).arrayBuffer()
    );
    const frames = getFrames(tagged);
    const readText = (id: string) =>
      new TextDecoder("utf-16").decode(frames.get(id)!.subarray(1));

    expect(readText("TPE1")).toBe("Miku/Rin");
    expect(readText("TCOM")).toBe("A / B/Arranger");
    expect(frames.has("APIC")).toBe(false);
  });
});

describe("addFlacTags", () => {
  it("preserves metadata and audio bytes without mutating the inputs", async () => {
    const audioBytes = new Uint8Array([0xff, 0xf8, 0x12, 0x34]);
    const source = new Uint8Array(42 + audioBytes.byteLength);
    source.set([0x66, 0x4c, 0x61, 0x43, 0x80, 0, 0, 34]);
    source.set(audioBytes, 42);
    const sourceBefore = source.slice();
    const cover = makePngCover();
    const coverBefore = cover.slice();

    const blob = await addFlacTags(
      source.buffer,
      music,
      ["Miku"],
      cover.buffer
    );
    const result = new Uint8Array(await blob.arrayBuffer());

    expect(blob.type).toBe("audio/flac");
    expect(Array.from(result.subarray(0, 4))).toEqual([0x66, 0x4c, 0x61, 0x43]);
    expect(result.subarray(8, 42)).toEqual(source.subarray(8, 42));
    expect(result.slice(-audioBytes.byteLength)).toEqual(audioBytes);
    const { common } = await parseBuffer(result);
    expect(common.picture).toMatchObject([
      { format: "image/png", height: 739, type: "Cover (front)", width: 740 },
    ]);
    expect(source).toEqual(sourceBefore);
    expect(cover).toEqual(coverBefore);
  });

  it("keeps the existing cover if the new one is not an image", async () => {
    const source = new Uint8Array(46);
    source.set([0x66, 0x4c, 0x61, 0x43, 0x80, 0, 0, 34]);
    source.set([0xff, 0xf8, 0x12, 0x34], 42);
    const errorPage = new TextEncoder().encode("<Error/>").buffer;

    const withCover = await addFlacTags(
      source.buffer,
      music,
      ["Miku"],
      makePngCover().buffer
    );
    const result = await addFlacTags(
      await withCover.arrayBuffer(),
      { ...music, title: "New title" },
      ["Miku"],
      errorPage
    );

    const { common } = await parseBuffer(
      new Uint8Array(await result.arrayBuffer())
    );
    expect(common.title).toBe("New title");
    expect(common.picture).toMatchObject([{ format: "image/png", width: 740 }]);
  });

  it("replaces the front cover and keeps other pictures", async () => {
    const flac = new Uint8Array(46);
    flac.set([0x66, 0x4c, 0x61, 0x43, 0x80, 0, 0, 34]);
    flac.set([0xff, 0xf8, 0x12, 0x34], 42);
    const png = { data: makePngCover(), format: "image/png" };
    const source = await updateBuffer(flac, {
      picture: [
        { ...png, description: "old", type: "Cover (front)" },
        { ...png, description: "back", height: 3, type: "Cover (back)" },
      ],
    });

    const result = await addFlacTags(
      source.slice().buffer,
      music,
      ["Miku"],
      makePngCover().buffer
    );

    const { common } = await parseBuffer(
      new Uint8Array(await result.arrayBuffer())
    );
    expect(common.picture).toHaveLength(2);
    expect(common.picture).toMatchObject([
      { description: "cover", type: "Cover (front)" },
      { ...png, description: "back", height: 3, type: "Cover (back)" },
    ]);
  });
});
