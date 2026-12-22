// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import type { IMusicDifficultyInfo, IMusicMeta } from "../types";
import { addDataToMusicMeta } from ".";

describe("addDataToMusicMeta", () => {
  it("adds the level, plus marker and note count of the matching chart", () => {
    const metas = [
      { music_id: 2, difficulty: "expert" },
      { music_id: 2, difficulty: "master" },
    ] as IMusicMeta[];
    const difficulties = [
      { musicId: 2, musicDifficulty: "expert", playLevel: 24 },
      {
        musicId: 2,
        musicDifficulty: "master",
        playLevel: 29,
        isPlus: true,
        totalNoteCount: 975,
      },
    ] as IMusicDifficultyInfo[];

    const [expert, master] = addDataToMusicMeta(metas, difficulties);

    expect(master).toMatchObject({ level: 29, isPlus: true, note_count: 975 });
    expect(expert.level).toBe(24);
    expect(expert.isPlus).toBeUndefined();
  });
});
