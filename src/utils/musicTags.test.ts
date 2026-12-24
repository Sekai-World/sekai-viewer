import { expect, it } from "vitest";
import { getDisplayMusicTags } from "./musicTags";

it("keeps Roki in All and Leo/need but not Virtual Singer", () => {
  const tags = [
    { id: 3, musicId: 2, musicTag: "all", seq: 0 },
    { id: 4, musicId: 2, musicTag: "vocaloid", seq: 1 },
    { id: 5, musicId: 2, musicTag: "light_music_club", seq: 6 },
  ];
  const vocals = ["original_song", "sekai", "another_vocal"].map(
    (musicVocalType) => ({ musicId: 2, musicVocalType })
  );
  expect(getDisplayMusicTags(tags, vocals)).toEqual([tags[0], tags[2]]);
  expect(tags).toHaveLength(3);
});

it("keeps Virtual Singer collaborations without a SEKAI version", () => {
  const tags = [
    { id: 1, musicId: 1, musicTag: "vocaloid", seq: 1 },
    { id: 2, musicId: 1, musicTag: "other", seq: 2 },
    { id: 3, musicId: 2, musicTag: "vocaloid", seq: 1 },
    { id: 4, musicId: 2, musicTag: "other", seq: 2 },
  ];
  expect(
    getDisplayMusicTags(tags, [
      { musicId: 1, musicVocalType: "virtual_singer" },
      { musicId: 2, musicVocalType: "sekai" },
    ])
  ).toEqual([tags[0], tags[1], tags[3]]);
});
