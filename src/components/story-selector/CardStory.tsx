import React, { useEffect } from "react";
import { Route, Routes, useMatch } from "react-router";
import { useRouteBase } from "../../utils/useRouteBase";
import WithRouteMatch from "./WithRouteMatch";

import { useCachedData } from "../../utils";
import { useRootStore } from "../../stores/root";
import type {
  ICharaProfile,
  ICardInfo,
  ICardEpisode,
  ServerRegion,
} from "../../types.d";

import { Grid, CardContent, Card, styled } from "@mui/material";

import LinkNoDecorationAlsoNoHover from "../styled/LinkNoDecorationAlsoHover";
const CardSelect = styled(Card)`
  &:hover {
    cursor: pointer;
    border: 1px solid rgba(255, 255, 255, 0.12);
  }
`;

import { ContentTrans } from "../helpers/ContentTrans";
import ImageWrapper from "../helpers/ImageWrapper";
import CharaSelectGrid from "./CharaSelectGrid";

const CardStory: React.FC<{
  onSetStory: (data?: {
    storyType: string;
    storyId: string;
    region: ServerRegion;
  }) => void;
}> = ({ onSetStory }) => {
  const path = useRouteBase();
  const [characterProfiles] = useCachedData<ICharaProfile>("characterProfiles");
  const [cards] = useCachedData<ICardInfo>("cards");
  const [cardEpisodes] = useCachedData<ICardEpisode>("cardEpisodes");
  const {
    region,
    settings: { isShowSpoiler },
  } = useRootStore();

  const leafMatch = useMatch({
    path: `${path}/:charaId/:cardId/:episodeId`,
    end: false,
  });
  useEffect(() => {
    if (leafMatch) {
      onSetStory({
        storyType: "cardStory",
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
      <Route
        path=":charaId"
        element={
          <WithRouteMatch>
            {(match) => {
              const charaId = match?.params.charaId;
              if (charaId && cards) {
                const filteredCards = cards.filter(
                  (card) =>
                    card.characterId === Number(charaId) &&
                    (isShowSpoiler ||
                      (card.releaseAt ?? card.archivePublishedAt!) <=
                        new Date().getTime())
                );
                if (filteredCards.length) {
                  return (
                    <Grid container spacing={1}>
                      {filteredCards.map((card) => (
                        <Grid key={card.id} size={{ xs: 12, sm: 6, md: 3 }}>
                          <LinkNoDecorationAlsoNoHover
                            to={`${match?.url}/${card.id}`}
                          >
                            <CardSelect>
                              <CardContent>
                                <ImageWrapper
                                  src={`character/member_small/${card.assetbundleName}/card_normal.webp`}
                                  bgColor=""
                                  duration={0}
                                />
                              </CardContent>
                              <CardContent>
                                <ContentTrans
                                  contentKey={`card_prefix:${card.id}`}
                                  original={card.prefix}
                                  originalProps={{
                                    style: { overflow: "hidden" },
                                  }}
                                  translatedProps={{
                                    style: { overflow: "hidden" },
                                  }}
                                />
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
      <Route
        path=":charaId/:cardId"
        element={
          <WithRouteMatch>
            {(match) => {
              const cardId = match?.params.cardId;
              if (cardId && cardEpisodes) {
                const episodes = cardEpisodes.filter(
                  (ce) => ce.cardId === Number(cardId)
                );
                if (episodes.length) {
                  return (
                    <Grid container spacing={1}>
                      {episodes.map((episode) => (
                        <Grid key={episode.id} size={{ xs: 12, sm: 6, md: 3 }}>
                          <LinkNoDecorationAlsoNoHover
                            to={`${match?.url}/${episode.id}`}
                          >
                            <CardSelect>
                              <CardContent>
                                <ContentTrans
                                  contentKey={`card_episode_title:${episode.title}`}
                                  original={episode.title}
                                  originalProps={{
                                    style: { overflow: "hidden" },
                                  }}
                                  translatedProps={{
                                    style: { overflow: "hidden" },
                                  }}
                                />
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
export default CardStory;
