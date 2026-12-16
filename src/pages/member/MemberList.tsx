import { Grid, styled } from "@mui/material";
import React, { Fragment, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { useRouteBase } from "../../utils/useRouteBase";
import { IGameChara, IUnitProfile } from "../../types";
import { getRemoteAssetURL, useCachedData } from "../../utils";
import { UnitLogoMap } from "../../utils/resources";
import { observer } from "mobx-react-lite";
import { useRootStore } from "../../stores/root";
import TypographyHeader from "../../components/styled/TypographyHeader";
import ContainerContent from "../../components/styled/ContainerContent";

import ColumnGrid from "../../components/styled/ColumnGrid";

const MemberSelectImg = styled("img")`
  width: 100%;
  cursor: pointer;
`;

const MemberImage: React.FC<{ id: number }> = ({ id }) => {
  const path = useRouteBase();
  const { region } = useRootStore();

  const [url, setUrl] = useState<string>("");

  useEffect(() => {
    void getRemoteAssetURL(
      `character/character_select/chr_tl_${id}.webp`,
      setUrl,
      "minio",
      region
    );
  }, [id, region]);

  return (
    <Grid key={`chara-${id}`} size={{ xs: 3, md: 2 }}>
      <Link to={path + "/" + id} style={{ textDecoration: "none" }}>
        <MemberSelectImg src={url} alt={String(id)}></MemberSelectImg>
      </Link>
    </Grid>
  );
};

const UnitIconImg = styled("img")(({ theme }) => ({
  [theme.breakpoints.down("md")]: {
    height: "48px",
  },
  height: "96px",
}));

const MemberList: React.FC<unknown> = observer(() => {
  const { t } = useTranslation();
  const { region } = useRootStore();

  const [unitProfiles] = useCachedData<IUnitProfile>("unitProfiles");
  const [gameCharas] = useCachedData<IGameChara>("gameCharacters");

  const [charaUnitMap, setCharaUnitMap] = useState<{
    [key: string]: IGameChara[];
  }>({});

  useEffect(() => {
    document.title = t("title:memberList");
  }, [t]);

  useEffect(() => {
    if (
      unitProfiles &&
      unitProfiles.length &&
      gameCharas &&
      gameCharas.length
    ) {
      const units = unitProfiles
        .sort((a, b) => a.seq - b.seq)
        .map((up) => up.unit);
      setCharaUnitMap(
        units.reduce<{ [key: string]: IGameChara[] }>((sum, unit) => {
          sum[unit] = gameCharas.filter((gc) => gc.unit === unit);
          return sum;
        }, {})
      );
    }
  }, [unitProfiles, gameCharas]);

  return (
    <Fragment>
      <TypographyHeader>{t("common:character")}</TypographyHeader>
      <ContainerContent>
        <ColumnGrid container spacing={1}>
          {Object.keys(charaUnitMap).map((unit) => (
            <Fragment key={`unit-${unit}`}>
              <Grid
                container
                style={{ margin: "0.3em 0" }}
                sx={{
                  justifyContent: "center",
                }}
              >
                <Link to={"/unit/" + unit}>
                  <UnitIconImg
                    src={UnitLogoMap[region][unit]}
                    alt={unit}
                  ></UnitIconImg>
                </Link>
              </Grid>
              <Grid
                container
                spacing={2}
                style={{ marginBottom: "1em" }}
                sx={{
                  justifyContent: "center",
                }}
              >
                {charaUnitMap[unit].map((chara) => (
                  <MemberImage id={chara.id} key={chara.id} />
                ))}
              </Grid>
            </Fragment>
          ))}
        </ColumnGrid>
      </ContainerContent>
    </Fragment>
  );
});

export default MemberList;
