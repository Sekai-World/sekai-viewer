import { imageDimensionsFromData } from "image-dimensions";
import { IMusicInfo } from "../types";
import { toBlobPart } from "./blob";

/** Returns `undefined` if the data is not an image, such as an error page. */
function getCover(coverImage: ArrayBuffer) {
  const data = new Uint8Array(coverImage);
  const image = imageDimensionsFromData(data);

  return (
    image && {
      data,
      description: "cover",
      format: `image/${image.type}`,
      height: image.height,
      type: "Cover (front)",
      width: image.width,
    }
  );
}

export async function addID3Tags(
  source: ArrayBuffer,
  music: IMusicInfo,
  vocals: string[],
  coverImage: ArrayBuffer
): Promise<Blob> {
  // ID3v2.3 separates names with a slash. They are joined here, because a name
  // can contain a slash as well, such as the composer "八王子P / Giga".
  const joinNames = (names: string[]) => names.filter(Boolean).join("/");

  const cover = getCover(coverImage);
  const { updateBuffer } = await import("music-metadata");
  const tagged = await updateBuffer(
    new Uint8Array(source),
    {
      artist: joinNames(vocals) || null,
      composers: joinNames([music.composer, music.arranger]) || null,
      lyricists: music.lyricist || null,
      picture: cover && [cover],
      title: music.title || null,
    },
    { id3Version: 3, replaceId3: true }
  );

  return new Blob([toBlobPart(tagged)], { type: "audio/mpeg" });
}

export async function addFlacTags(
  source: ArrayBuffer,
  music: IMusicInfo,
  vocals: string[],
  coverImage: ArrayBuffer
): Promise<Blob> {
  const artists = vocals.map((name) => name.trim()).filter(Boolean);

  const bytes = new Uint8Array(source);
  const cover = getCover(coverImage);

  const { parseBuffer, updateBuffer } = await import("music-metadata");
  const { common } = await parseBuffer(bytes);
  const otherPictures = (common.picture ?? []).filter(
    (picture) => picture.type !== "Cover (front)"
  );
  const tagged = await updateBuffer(bytes, {
    arrangers: music.arranger || null,
    artist: artists.join(", ") || null,
    artists: artists.length ? artists : null,
    composers: music.composer || null,
    lyricists: music.lyricist || null,
    picture: cover && [cover, ...otherPictures],
    title: music.title || null,
  });

  return new Blob([toBlobPart(tagged)], { type: "audio/flac" });
}
