import React, { useMemo, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { Route, Routes, useMatch } from "react-router";
import { useRouteBase } from "../../utils/useRouteBase";

import type { ServerRegion } from "../../types.d";

import { Grid, Typography, Card, CardContent, styled } from "@mui/material";
import LinkNoDecorationAlsoNoHover from "../../components/styled/LinkNoDecorationAlsoHover";
const CardSelect = styled(Card)`
  &:hover {
    cursor: pointer;
    border: 1px solid rgba(255, 255, 255, 0.12);
  }
`;

import Path from "./Path";
import EventStory from "./EventStory";
import UnitStory from "./UnitStory";
import CharaStory from "./CharaStory";
import CardStory from "./CardStory";
import AreaTalk from "./AreaTalk";
import SpecialStory from "./SpecialStory";
import MysekaiTalk from "./MysekaiTalk";

const StorySelector: React.FC<{
  onSetStory: (data?: {
    storyType: string;
    storyId: string;
    region: ServerRegion;
  }) => void;
}> = ({ onSetStory }) => {
  const { t } = useTranslation();
  const path = useRouteBase();

  const handleSetStory = onSetStory;

  const rootMatch = useMatch({
    path: `${path}`,
    end: true,
  });
  useEffect(() => {
    if (rootMatch) {
      onSetStory();
    }
  }, [rootMatch, onSetStory]);

  const catagory: {
    [key: string]: {
      breadcrumbName: string;
      path: string;
      disabled: boolean;
    };
  } = useMemo(
    () => ({
      eventStory: {
        breadcrumbName: t("story_reader:selectValue.eventStory"),
        path: "/eventStory",
        disabled: false,
      },
      unitStory: {
        breadcrumbName: t("story_reader:selectValue.unitStory"),
        path: "/unitStory",
        disabled: false,
      },
      charaStory: {
        breadcrumbName: t("story_reader:selectValue.charaStory"),
        path: "/charaStory",
        disabled: false,
      },
      cardStory: {
        breadcrumbName: t("story_reader:selectValue.cardStory"),
        path: "/cardStory",
        disabled: false,
      },
      areaTalk: {
        breadcrumbName: t("story_reader:selectValue.areaTalk"),
        path: "/areaTalk",
        disabled: false,
      },
      specialStory: {
        breadcrumbName: t("story_reader:selectValue.specialStory"),
        path: "/specialStory",
        disabled: false,
      },
      mysekaiTalk: {
        breadcrumbName: t("story_reader:selectValue.mysekaiTalk"),
        path: "/mysekaiTalk",
        disabled: window.location.href.includes("live2d") ? true : false,
      },
      liveTalk: {
        breadcrumbName: t("story_reader:selectValue.liveTalk"),
        path: "/liveTalk",
        disabled: true,
      },
    }),
    [t]
  );

  return (
    <>
      <Path catagory={catagory} />
      <Routes>
        <Route
          index
          element={
            <Grid container spacing={1}>
              {Object.entries(catagory).map(([key, c]) => {
                if (c.disabled) {
                  return (
                    <Grid key={key} size={{ xs: 12, sm: 6, md: 3 }}>
                      <Card>
                        <CardContent>
                          <Typography color="textSecondary">
                            {c.breadcrumbName}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                } else {
                  return (
                    <Grid key={key} size={{ xs: 12, sm: 6, md: 3 }}>
                      <LinkNoDecorationAlsoNoHover to={`${path}${c.path}`}>
                        <CardSelect>
                          <CardContent>
                            <Typography>{c.breadcrumbName}</Typography>
                          </CardContent>
                        </CardSelect>
                      </LinkNoDecorationAlsoNoHover>
                    </Grid>
                  );
                }
              })}
            </Grid>
          }
        />
        <Route
          path="eventStory/*"
          element={<EventStory onSetStory={handleSetStory} />}
        />
        <Route
          path="unitStory/*"
          element={<UnitStory onSetStory={handleSetStory} />}
        />
        <Route
          path="charaStory/*"
          element={<CharaStory onSetStory={handleSetStory} />}
        />
        <Route
          path="cardStory/*"
          element={<CardStory onSetStory={handleSetStory} />}
        />
        <Route
          path="areaTalk/*"
          element={<AreaTalk onSetStory={handleSetStory} />}
        />
        <Route
          path="specialStory/*"
          element={<SpecialStory onSetStory={handleSetStory} />}
        />
        <Route
          path="mysekaiTalk/*"
          element={<MysekaiTalk onSetStory={handleSetStory} />}
        />
      </Routes>
    </>
  );
};
export default StorySelector;
