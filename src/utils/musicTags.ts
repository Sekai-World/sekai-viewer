import type { IMusicTagInfo, IMusicVocalInfo } from "../types";

export function getDisplayMusicTags(
  tags: IMusicTagInfo[],
  vocals: Pick<IMusicVocalInfo, "musicId" | "musicVocalType">[]
) {
  // A Virtual Singer version of a SEKAI song doesn't imply tab membership.
  // The "other" tag alone can't distinguish these songs from VS collaborations.
  const sekaiIds = new Set(
    vocals.filter((v) => v.musicVocalType === "sekai").map((v) => v.musicId)
  );
  return tags.filter(
    (tag) => tag.musicTag !== "vocaloid" || !sekaiIds.has(tag.musicId)
  );
}
