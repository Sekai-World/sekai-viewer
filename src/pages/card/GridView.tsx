import { Card, CardContent, Typography, CardMedia, Grid } from "@mui/material";
import { Skeleton } from "@mui/material";
import React from "react";
import { useResolvedPath } from "react-router";
import { ICardInfo } from "../../types.d";
import { useAssetI18n, useCharaName } from "../../utils/i18n";
import { CardSmallImage } from "../../components/widgets/CardImage";
import { ContentTrans } from "../../components/helpers/ContentTrans";
import SpoilerCard from "../../components/helpers/SpoilerCard";

import ColumnGrid from "../../components/styled/ColumnGrid";

const GridView: React.FC<{ data?: ICardInfo }> = ({ data }) => {
  const { pathname: path } = useResolvedPath(".");
  const { getTranslated } = useAssetI18n();
  const getCharaName = useCharaName();

  if (!data) {
    // loading
    return (
      <Card>
        <Skeleton
          variant="rectangular"
          sx={{
            paddingTop: "56.25%",
          }}
        ></Skeleton>
        <CardContent>
          <Typography variant="subtitle1">
            <Skeleton variant="text" width="90%"></Skeleton>
          </Typography>
          <Typography variant="body2">
            <Skeleton variant="text" width="30%"></Skeleton>
          </Typography>
        </CardContent>
      </Card>
    );
  }
  return (
    <SpoilerCard
      releaseTime={new Date(data.releaseAt ?? data.archivePublishedAt)}
      toPath={path + "/" + data.id}
    >
      <CardMedia
        title={getTranslated(`card_prefix:${data.id}`, data.prefix)}
        style={{
          position: "relative",
        }}
      >
        <CardSmallImage card={data}></CardSmallImage>
      </CardMedia>
      <CardContent style={{ paddingBottom: "16px" }}>
        <ColumnGrid container spacing={1}>
          <Grid>
            <ContentTrans
              contentKey={`card_prefix:${data.id}`}
              original={data.prefix}
              originalProps={{
                variant: "subtitle1",
              }}
              translatedProps={{
                variant: "subtitle1",
              }}
            />
          </Grid>
          <Grid>
            <Typography variant="body2" color="textSecondary">
              {getCharaName(data.characterId)}
            </Typography>
          </Grid>
        </ColumnGrid>
      </CardContent>
    </SpoilerCard>
  );
};

export default GridView;
