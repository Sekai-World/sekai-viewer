import React, { useEffect } from "react";
import { Route, Switch, useRouteMatch } from "react-router-dom";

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
  const { path } = useRouteMatch();
  const [characterProfiles] = useCachedData<ICharaProfile>("characterProfiles");
  const { region } = useRootStore();

  const leafMatch = useRouteMatch({
    path: `${path}/:charaId`,
    strict: true,
  });
  useEffect(() => {
    if (leafMatch) {
      onSetStory({
        storyType: "charaStory",
        storyId: leafMatch.url,
        region,
      });
    } else {
      onSetStory();
    }
  }, [leafMatch, onSetStory, region]);

  return (
    <Switch>
      <Route path={`${path}`} exact>
        <CharaSelectGrid path={path} characterProfiles={characterProfiles} />
      </Route>
    </Switch>
  );
};
export default CharaStory;
