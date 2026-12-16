import { Divider, Grid, Paper, Typography } from "@mui/material";
import React, { Fragment, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useParams } from "react-router";
import Image from "../components/helpers/Image";
import {
  IGameChara,
  IMusicInfo,
  IMusicTagInfo,
  IUnitProfile,
} from "../types.d";
import { getRemoteAssetURL, useCachedData, useMusics } from "../utils";
import { useAssetI18n, useCharaName } from "../utils/i18n";
import { charaIcons, UnitLogoMap } from "../utils/resources";
import ColorPreview from "../components/helpers/ColorPreview";
import {
  CharaNameTrans,
  ContentTrans,
} from "../components/helpers/ContentTrans";
import { OpenInNew } from "@mui/icons-material";
import { observer } from "mobx-react-lite";
import { useRootStore } from "../stores/root";
import TypographyHeader from "../components/styled/TypographyHeader";
import ContainerContent from "../components/styled/ContainerContent";
import GridOut from "../components/styled/GridOut";
import LinkNoDecoration from "../components/styled/LinkNoDecoration";
import DetailRow from "../components/blocks/DetailRow";

import ColumnGrid, { ColumnGridOut } from "../components/styled/ColumnGrid";

const unitIdTagMap: { [key: string]: string } = {
  light_sound: "light_music_club",
  piapro: "vocaloid",
};

const UnitMusicImage: React.FC<{
  assetbundleName: string;
  title: string;
}> = ({ assetbundleName, title }) => {
  const [img, setImg] = useState<string>("");

  useEffect(() => {
    if (!img)
      void getRemoteAssetURL(
        `music/jacket/${assetbundleName}/${assetbundleName}.webp`,
        setImg
      );
  }, [assetbundleName, img]);

  return <Image src={img} alt={title} bgColor="" />;
};

const UnitDetail: React.FC<unknown> = observer(() => {
  const { unitId } = useParams() as { unitId: string };
  const { t } = useTranslation();
  const { getTranslated } = useAssetI18n();
  const getCharaName = useCharaName();
  const { region } = useRootStore();

  const [unitProfiles] = useCachedData<IUnitProfile>("unitProfiles");
  const [gameCharas] = useCachedData<IGameChara>("gameCharacters");
  const [musics] = useMusics();
  const [musicTags] = useCachedData<IMusicTagInfo>("musicTags");

  const [unit, setUnit] = useState<IUnitProfile>();
  const [unitCharas, setUnitCharas] = useState<IGameChara[]>([]);
  const [unitMusics, setUnitMusics] = useState<IMusicInfo[]>([]);

  useEffect(() => {
    document.title = t("title:unitDetail", { name: unit?.unitName });
  }, [t, unit]);

  useEffect(() => {
    if (unitProfiles && gameCharas && musics && musicTags) {
      setUnit(unitProfiles.find((up) => up.unit === unitId));
      setUnitCharas(gameCharas.filter((gc) => gc.unit === unitId));
      const unitMusicIds = musicTags
        .filter(
          (mt) =>
            mt.musicTag ===
            (Object.prototype.hasOwnProperty.call(unitIdTagMap, unitId)
              ? unitIdTagMap[unitId]
              : unitId)
        )
        .map((mt) => mt.musicId);
      setUnitMusics(musics.filter((m) => unitMusicIds.includes(m.id)));
    }
  }, [unitProfiles, unitId, gameCharas, musics, musicTags]);

  return unit ? (
    <Fragment>
      <TypographyHeader>
        {getTranslated(`unit_profile:${unit.unit}.name`, unit.unitName)}
      </TypographyHeader>
      <ContainerContent maxWidth="md">
        <div style={{ textAlign: "center" }}>
          <img
            src={UnitLogoMap[region][unit.unit]}
            alt={unit.unitName}
            style={{ maxWidth: "100%" }}
          ></img>
        </div>
        <ColumnGridOut container>
          <Grid
            container
            direction="row"
            wrap="nowrap"
            sx={{
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Typography variant="subtitle1" style={{ fontWeight: 600 }}>
              {t("common:id")}
            </Typography>
            <Typography>{unit.seq}</Typography>
          </Grid>
          <Divider style={{ margin: "1% 0" }} />
          <Grid
            container
            direction="row"
            wrap="nowrap"
            sx={{
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Grid size={2}>
              <Typography variant="subtitle1" style={{ fontWeight: 600 }}>
                {t("unit:introduction")}
              </Typography>
            </Grid>
            <Grid size={{ xs: 6, md: 8 }}>
              <Grid
                container
                sx={{
                  justifyContent: "flex-end",
                }}
              >
                <ContentTrans
                  contentKey={`unit_profile:${unit.unit}.profileSentence`}
                  original={unit.profileSentence}
                />
              </Grid>
            </Grid>
          </Grid>
          <Divider style={{ margin: "1% 0" }} />
          <Grid
            container
            direction="row"
            wrap="nowrap"
            sx={{
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Grid>
              <Typography variant="subtitle1" style={{ fontWeight: 600 }}>
                {t("unit:colorCode")}
              </Typography>
            </Grid>
            <Grid>
              <Grid container spacing={1}>
                <Grid>
                  <Typography>{unit.colorCode}</Typography>
                </Grid>
                <Grid>
                  <ColorPreview colorCode={unit.colorCode} />
                </Grid>
              </Grid>
            </Grid>
          </Grid>
          <Divider style={{ margin: "1% 0" }} />
          <DetailRow label={t("member:scenario")} labelSize={8}>
            <Grid
              container
              sx={{
                justifyContent: "flex-end",
              }}
            >
              <LinkNoDecoration to={`/storyreader/unitStory/${unit.unit}`}>
                <Grid
                  container
                  sx={{
                    alignItems: "center",
                  }}
                >
                  <OpenInNew />
                </Grid>
              </LinkNoDecoration>
            </Grid>
          </DetailRow>
          <Divider style={{ margin: "1% 0" }} />
        </ColumnGridOut>
      </ContainerContent>
      <TypographyHeader>
        {t("common:character", {
          count: unitCharas.length,
        })}
      </TypographyHeader>
      <ContainerContent maxWidth="md">
        <GridOut
          container
          direction="row"
          spacing={2}
          sx={{
            justifyContent: "center",
          }}
        >
          {unitCharas.map((uc) => (
            <Fragment key={`chara-${uc.id}`}>
              <Grid size={{ xs: 6, md: 4, lg: 3 }}>
                <Link to={"/chara/" + uc.id} style={{ textDecoration: "none" }}>
                  <Paper>
                    <ColumnGrid
                      container
                      sx={{
                        alignItems: "center",
                      }}
                    >
                      <Grid>
                        <Grid
                          container
                          sx={{
                            justifyContent: "flex-end",
                            alignItems: "flex-start",
                          }}
                        >
                          <img
                            key={uc.id}
                            height="84"
                            src={charaIcons[`CharaIcon${uc.id}`]}
                            alt={getCharaName(uc.id)}
                          ></img>
                        </Grid>
                      </Grid>
                      <Grid>
                        <CharaNameTrans
                          characterId={uc.id}
                          originalProps={{
                            align: "center",
                            style: { fontWeight: 600 },
                            variant: "subtitle1",
                          }}
                          translatedProps={{
                            align: "center",
                            variant: "subtitle2",
                          }}
                        />
                      </Grid>
                    </ColumnGrid>
                  </Paper>
                </Link>
              </Grid>
            </Fragment>
          ))}
        </GridOut>
      </ContainerContent>
      <TypographyHeader>{t("common:music")}</TypographyHeader>
      <ContainerContent>
        <GridOut
          container
          direction="row"
          spacing={2}
          sx={{
            justifyContent: "center",
          }}
        >
          {unitMusics.map((um) => (
            <Fragment key={`music-${um.id}`}>
              <Grid size={{ xs: 6, md: 3, lg: 2 }}>
                <Link to={"/music/" + um.id} style={{ textDecoration: "none" }}>
                  <Paper>
                    <Grid container spacing={1}>
                      <Grid size={12}>
                        <UnitMusicImage
                          assetbundleName={um.assetbundleName}
                          title={getTranslated(
                            `music_titles:${um.id}`,
                            um.title
                          )}
                          key={um.id}
                        />
                      </Grid>
                      <Grid size={12}>
                        <ContentTrans
                          contentKey={`music_titles:${um.id}`}
                          original={um.title}
                          originalProps={{
                            align: "center",
                            style: { fontWeight: 600 },
                            variant: "subtitle1",
                          }}
                          translatedProps={{
                            align: "center",
                            variant: "subtitle2",
                          }}
                        />
                      </Grid>
                    </Grid>
                  </Paper>
                </Link>
              </Grid>
            </Fragment>
          ))}
        </GridOut>
      </ContainerContent>
    </Fragment>
  ) : (
    <div>
      Loading... If you saw this for a while, unit {unitId} does not exist.
    </div>
  );
});

export default UnitDetail;
