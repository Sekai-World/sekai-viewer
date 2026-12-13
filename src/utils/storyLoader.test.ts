// @vitest-environment jsdom
import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SnippetAction } from "../types.d";
import { fixVoiceUrl } from "./voiceFinder";
import { useMediaUrlForLive2D } from "./storyLoader";
import type { IScenarioData } from "../types.d";
import type { IScenarioInfo } from "./storyLoader";

vi.mock("./index", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./index")>()),
  useCachedData: () => [[]],
}));

vi.mock("./voiceFinder", () => ({
  fixVoiceUrl: vi.fn(
    async (_voiceMap: unknown, _region: unknown, _id: unknown, url: string) =>
      url
  ),
}));

describe("card story voice urls", () => {
  beforeEach(() => {
    vi.mocked(fixVoiceUrl).mockClear();
  });

  it("uses the scenario id without the Japanese copy suffix in voice paths", async () => {
    const info = {
      region: "jp",
      isCardStory: true,
      isActionSet: false,
    } as unknown as IScenarioInfo;
    const snData = {
      ScenarioId: "016048_rui01 のコピー",
      Snippets: [{ Action: SnippetAction.Talk, ReferenceIndex: 0 }],
      TalkData: [
        {
          TalkCharacters: [{}],
          Voices: [{ VoiceId: "voice_card_ev_wonder_22_16_4a_10_16" }],
        },
      ],
      SpecialEffectData: [],
      SoundData: {},
    } as unknown as IScenarioData;

    const { result } = renderHook(() => useMediaUrlForLive2D());
    const urls = await result.current(info, snData);

    expect(urls).toHaveLength(1);
    expect(urls[0].url).toContain(
      "sound/card_scenario/voice/016048_rui01/voice_card_ev_wonder_22_16_4a_10_16.mp3"
    );
    expect(urls[0].url).not.toContain("%20");
  });
});
