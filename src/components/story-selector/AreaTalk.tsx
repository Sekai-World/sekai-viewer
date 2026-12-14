import React, { useEffect, useCallback, useState } from "react";
import { Route, Routes, useMatch } from "react-router";
import { useRouteBase } from "../../utils/useRouteBase";
import WithRouteMatch from "./WithRouteMatch";
import { useTranslation } from "react-i18next";
import clsx from "clsx";

import { realityAreaWorldmap, useCachedData } from "../../utils";
import { useCharaName } from "../../utils/i18n";
import { useRootStore } from "../../stores/root";
import {
  IArea,
  IActionSet,
  ICharacter2D,
  IGameChara,
  ServerRegion,
} from "../../types.d";
import { charaIcons } from "../../utils/resources";

import {
  Grid,
  CardContent,
  Card,
  Avatar,
  styled,
  Stack,
  Tooltip,
  IconButton,
  Typography,
  Button,
} from "@mui/material";

import PaperContainer from "../../components/styled/PaperContainer";
import LinkNoDecorationAlsoNoHover from "../styled/LinkNoDecorationAlsoHover";
const CardSelect = styled(Card)`
  height: 100%;
  &:hover {
    cursor: pointer;
    border: 1px solid rgba(255, 255, 255, 0.12);
  }
`;

import { ContentTrans, ContentListTrans } from "../helpers/ContentTrans";
import ImageWrapper from "../helpers/ImageWrapper";

const AreaCard: React.FC<{
  img: string;
  to: string;
  areaId: number;
  areaName: string;
  areaSubName?: string;
}> = ({ img, to, areaId, areaName, areaSubName }) => {
  return (
    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
      <LinkNoDecorationAlsoNoHover to={to}>
        <CardSelect>
          <Stack
            direction="column"
            sx={{
              justifyContent: "space-between",
              height: "100%",
            }}
          >
            <CardContent>
              <ImageWrapper src={img} bgColor="" duration={0} />
            </CardContent>
            <CardContent>
              {areaSubName ? (
                <ContentListTrans
                  content={[
                    {
                      contentKey: `area_name:${areaId}`,
                      original: areaName,
                    },
                    {
                      contentKey: `area_subname:${areaId}`,
                      original: areaSubName,
                    },
                  ]}
                  format={(content) => `${content[0]}-${content[1]}`}
                  originalProps={{ style: { overflow: "hidden" } }}
                  translatedProps={{ style: { overflow: "hidden" } }}
                />
              ) : (
                <ContentTrans
                  contentKey={`area_name:${areaId}`}
                  original={areaName}
                  originalProps={{ style: { overflow: "hidden" } }}
                  translatedProps={{ style: { overflow: "hidden" } }}
                />
              )}
            </CardContent>
          </Stack>
        </CardSelect>
      </LinkNoDecorationAlsoNoHover>
    </Grid>
  );
};

const CharacterFilter: React.FC<{
  onFilter: (not_select: number[]) => void;
}> = ({ onFilter }) => {
  const { t } = useTranslation();
  const [charas] = useCachedData<IGameChara>("gameCharacters");
  const getCharaName = useCharaName();

  const [characterNotSelected, setCharacterNotSelected] = useState<number[]>(
    []
  );

  const handleCharaIconClick = useCallback(
    (chara: IGameChara) => {
      if (characterNotSelected.includes(chara.id)) {
        setCharacterNotSelected((prevList) =>
          prevList.filter((id) => id !== chara.id)
        );
      } else {
        setCharacterNotSelected((prevList) => [...prevList, chara.id]);
      }
    },
    [characterNotSelected]
  );

  const handleSelectAll = () => {
    setCharacterNotSelected([]);
  };
  const handleSelectClear = useCallback(() => {
    if (charas) setCharacterNotSelected(charas?.map((c) => c.id));
  }, [charas]);

  useEffect(() => {
    onFilter(characterNotSelected);
  }, [characterNotSelected, onFilter]);

  return (
    <PaperContainer>
      <Stack spacing={1}>
        <Typography variant="subtitle2">
          {t("filter:character.caption")}
        </Typography>
        <Grid container spacing={1}>
          {(charas || []).map((chara) => (
            <Grid key={"chara-filter-" + chara.id}>
              <Tooltip title={getCharaName(chara.id)} placement="top">
                <IconButton
                  size="small"
                  onClick={() => handleCharaIconClick(chara)}
                  className={clsx({
                    "icon-not-selected": characterNotSelected.includes(
                      chara.id
                    ),
                    "icon-selected": !characterNotSelected.includes(chara.id),
                  })}
                >
                  <Avatar
                    alt={getCharaName(chara.id)}
                    src={charaIcons[`CharaIcon${chara.id}` as "CharaIcon1"]}
                    sx={{ width: 32, height: 32 }}
                  />
                </IconButton>
              </Tooltip>
            </Grid>
          ))}
        </Grid>
        <Stack direction="row">
          <Button variant="text" onClick={handleSelectAll}>
            {t("filter:select_all")}
          </Button>
          <Button variant="text" onClick={handleSelectClear}>
            {t("filter:select_clear")}
          </Button>
        </Stack>
      </Stack>
    </PaperContainer>
  );
};

const AreaTalk: React.FC<{
  onSetStory: (data?: {
    storyType: string;
    storyId: string;
    region: ServerRegion;
  }) => void;
}> = ({ onSetStory }) => {
  const path = useRouteBase();
  const [areas] = useCachedData<IArea>("areas");
  const [actionSets] = useCachedData<IActionSet>("actionSets");
  const [chara2Ds] = useCachedData<ICharacter2D>("character2ds");
  const { region } = useRootStore();
  const [characterNotSelected, setCharacterNotSelected] = useState<number[]>(
    []
  );

  const leafMatch = useMatch({
    path: `${path}/:areaId/:actionSetId`,
    end: false,
  });
  useEffect(() => {
    if (leafMatch) {
      onSetStory({
        storyType: "areaTalk",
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
          <Grid
            container
            direction="row"
            spacing={1}
            sx={{
              alignItems: "stretch",
            }}
          >
            {!!areas &&
              areas
                .filter((area) => area.label)
                .map((area) => (
                  <AreaCard
                    key={area.id}
                    img={`worldmap/contents/collaboration/${
                      area.assetbundleName
                    }/img_worldmap_areas${String(area.id).padStart(2, "0")}.webp`}
                    to={`${path}/${area.id}`}
                    areaId={area.id}
                    areaName={area.name}
                    areaSubName={area.subName}
                  />
                ))}
            {!!areas &&
              areas
                .filter(
                  (area) => area.areaType === "spirit_world" && !area.label
                )
                .map((area) => (
                  <AreaCard
                    key={area.id}
                    img={`worldmap/contents/normal/img_worldmap_areas${String(
                      area.id
                    ).padStart(2, "0")}.webp`}
                    to={`${path}/${area.id}`}
                    areaId={area.id}
                    areaName={area.name}
                    areaSubName={area.subName}
                  />
                ))}
            {!!areas &&
              areas
                .filter((area) => area.areaType === "reality_world")
                .map((area, idx) => (
                  <AreaCard
                    key={area.id}
                    img={`worldmap/contents/normal/worldmap_area${String(
                      realityAreaWorldmap[String(idx + 1)]
                    ).padStart(2, "0")}.webp`}
                    to={`${path}/${area.id}`}
                    areaId={area.id}
                    areaName={area.name}
                    areaSubName={area.subName}
                  />
                ))}
          </Grid>
        }
      />
      <Route
        path=":areaId"
        element={
          <WithRouteMatch>
            {(match) => {
              const areaId = match?.params.areaId;
              if (areaId && areas) {
                const area = areas.find((area) => area.id === Number(areaId));
                if (area && actionSets && chara2Ds) {
                  return (
                    <Stack>
                      <CharacterFilter onFilter={setCharacterNotSelected} />
                      <Grid container spacing={1}>
                        {actionSets
                          .filter(
                            (as) =>
                              as.areaId === Number(areaId) &&
                              !(as.characterIds ?? []).reduce((prev, cid) => {
                                const character2d = chara2Ds.find(
                                  (c2d) => c2d.id === cid
                                );
                                if (!character2d) {
                                  return false;
                                }
                                return (
                                  prev &&
                                  characterNotSelected.includes(
                                    character2d.characterId
                                  )
                                );
                              }, true)
                          )
                          .map((actionSet) => (
                            <Grid
                              key={actionSet.id}
                              size={{ xs: 6, sm: 4, md: 3, lg: 2 }}
                            >
                              <LinkNoDecorationAlsoNoHover
                                to={`${match?.url}/${actionSet.id}`}
                              >
                                <CardSelect>
                                  <CardContent>
                                    <Grid container spacing={1}>
                                      {(actionSet.characterIds ?? []).map(
                                        (charaId) => {
                                          const character2d = chara2Ds.find(
                                            (c2d) => c2d.id === charaId
                                          );
                                          if (!character2d) {
                                            return null;
                                          }
                                          return (
                                            <Grid key={charaId}>
                                              <Avatar
                                                src={
                                                  charaIcons[
                                                    `CharaIcon${character2d.characterId}` as "CharaIcon1"
                                                  ]
                                                }
                                              />
                                            </Grid>
                                          );
                                        }
                                      )}
                                    </Grid>
                                  </CardContent>
                                </CardSelect>
                              </LinkNoDecorationAlsoNoHover>
                            </Grid>
                          ))}
                      </Grid>
                    </Stack>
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
export default AreaTalk;
