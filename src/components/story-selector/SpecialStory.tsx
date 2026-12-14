import React, { useEffect } from "react";
import { Route, Routes, useMatch } from "react-router";
import { useRouteBase } from "../../utils/useRouteBase";
import WithRouteMatch from "./WithRouteMatch";

import { useCachedData } from "../../utils";
import { useRootStore } from "../../stores/root";
import { ISpecialStory, ServerRegion } from "../../types.d";

import { Grid, CardContent, Card, Typography, styled } from "@mui/material";

import LinkNoDecorationAlsoNoHover from "../styled/LinkNoDecorationAlsoHover";
const CardSelect = styled(Card)`
  &:hover {
    cursor: pointer;
    border: 1px solid rgba(255, 255, 255, 0.12);
  }
`;

const SpecialStory: React.FC<{
  onSetStory: (data?: {
    storyType: string;
    storyId: string;
    region: ServerRegion;
  }) => void;
}> = ({ onSetStory }) => {
  const path = useRouteBase();
  const [specialStories] = useCachedData<ISpecialStory>("specialStories");
  const { region } = useRootStore();

  const leafMatch = useMatch({
    path: `${path}/:storyId/:episodeNo`,
    end: false,
  });
  useEffect(() => {
    if (leafMatch) {
      onSetStory({
        storyType: "specialStory",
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
          <Grid container spacing={1}>
            {!!specialStories &&
              specialStories
                .slice()
                .reverse()
                .map((sp) => (
                  <Grid key={sp.id} size={{ xs: 12, sm: 6, md: 3 }}>
                    <LinkNoDecorationAlsoNoHover to={`${path}/${sp.id}`}>
                      <CardSelect>
                        <CardContent>
                          {/* <ContentTrans
                      contentKey={`event_name:${ev.id}`}
                      original={ev.name}
                      originalProps={{ style: { overflow: "hidden" } }}
                      translatedProps={{ style: { overflow: "hidden" } }}
                    /> */}
                          <Typography style={{ overflow: "hidden" }}>
                            {sp.title}
                          </Typography>
                        </CardContent>
                      </CardSelect>
                    </LinkNoDecorationAlsoNoHover>
                  </Grid>
                ))}
          </Grid>
        }
      />
      <Route
        path=":storyId"
        element={
          <WithRouteMatch>
            {(match) => {
              const storyId = match?.params.storyId;
              if (storyId && specialStories) {
                const chapter = specialStories.find(
                  (sp) => sp.id === Number(storyId)
                );
                if (chapter) {
                  return (
                    <Grid container spacing={1}>
                      {chapter.episodes.map((episode) => (
                        <Grid key={episode.id} size={{ xs: 12, sm: 6, md: 3 }}>
                          <LinkNoDecorationAlsoNoHover
                            to={`${match?.url}/${episode.episodeNo}`}
                          >
                            <CardSelect>
                              <CardContent>
                                {/* <ContentTrans
                          contentKey={`event_story_episode_title:${episode.eventStoryId}-${episode.episodeNo}`}
                          original={episode.title}
                          originalProps={{
                            style: { overflow: "hidden" },
                          }}
                          translatedProps={{
                            style: { overflow: "hidden" },
                          }}
                        /> */}
                                <Typography style={{ overflow: "hidden" }}>
                                  {episode.title}
                                </Typography>
                              </CardContent>
                            </CardSelect>
                          </LinkNoDecorationAlsoNoHover>
                        </Grid>
                      ))}
                    </Grid>
                  );
                }
              }
              return null;
            }}
          </WithRouteMatch>
        }
      />
    </Routes>
  );
};
export default SpecialStory;
