import React, { useEffect } from "react";
import { Route, Routes, useMatch } from "react-router";
import { useRouteBase } from "../../utils/useRouteBase";

import { useCachedData } from "../../utils";
import { useRootStore } from "../../stores/root";
import { ICharaProfile, ServerRegion } from "../../types.d";

import CharaSelectGrid from "./CharaSelectGrid";

const CharaStory: React.FC<{
  onSetStory: (data?: {
    storyType: string;
    storyId: string;
    region: ServerRegion;
  }) => void;
}> = ({ onSetStory }) => {
  const path = useRouteBase();
  const [characterProfiles] = useCachedData<ICharaProfile>("characterProfiles");
  const { region } = useRootStore();

  const leafMatch = useMatch({
    path: `${path}/:charaId`,
    end: false,
  });
  useEffect(() => {
    if (leafMatch) {
      onSetStory({
        storyType: "charaStory",
        storyId: leafMatch.pathname,
        region,
      });
    } else {
      onSetStory();
    }
  }, [leafMatch, onSetStory, region]);

  return (
    <Routes>
      <Route
        index
        element={
          <CharaSelectGrid path={path} characterProfiles={characterProfiles} />
        }
      />
    </Routes>
  );
};
export default CharaStory;
