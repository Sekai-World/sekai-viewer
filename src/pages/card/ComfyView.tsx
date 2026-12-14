import { Typography, Grid, Paper } from "@mui/material";
import { Skeleton } from "@mui/material";
import React from "react";
import { useResolvedPath } from "react-router";
import { ICardInfo } from "../../types.d";
import { useCharaName } from "../../utils/i18n";
import { CardThumb } from "../../components/widgets/CardThumb";
import { ContentTrans } from "../../components/helpers/ContentTrans";
import { useCardType } from "../../utils";
import SvgSkeleton from "../../components/styled/SvgSkeleton";
import SpoilerCard from "../../components/helpers/SpoilerCard";

import ColumnGrid from "../../components/styled/ColumnGrid";

const ComfyViewSkeleton = () => (
  <Paper
    sx={(theme) => ({
      padding: theme.spacing(1.5),
      cursor: "pointer",
    })}
  >
    <ColumnGrid
      container
      columnSpacing={2}
      rowSpacing={1}
      sx={{
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <Grid
        container
        direction="row"
        spacing={1}
        sx={{
          justifyContent: "center",
        }}
      >
        <Grid size={4}>
          <SvgSkeleton variant="rectangular" />
        </Grid>
        <Grid size={4}>
          <SvgSkeleton variant="rectangular" />
        </Grid>
      </Grid>
      <Grid>
        <Typography variant="body1">
          <Skeleton
            variant="text"
            width="70%"
            style={{ margin: "0 auto" }}
          ></Skeleton>
        </Typography>
      </Grid>
      <Grid>
        <Typography variant="body2">
          <Skeleton
            variant="text"
            width="40%"
            style={{ margin: "0 auto" }}
          ></Skeleton>
        </Typography>
      </Grid>
    </ColumnGrid>
  </Paper>
);

const ComfyView: React.FC<{ data?: ICardInfo }> = ({ data }) => {
  const { pathname: path } = useResolvedPath(".");
  const getCharaName = useCharaName();

  const { isTrainableCard, isTrainedOnlyCard } = useCardType(data);

  if (!data) {
    // loading
    return <ComfyViewSkeleton />;
  }
  return (
    <SpoilerCard
      releaseTime={new Date(data.releaseAt ?? data.archivePublishedAt)}
      toPath={`${path}/${data.id}`}
    >
      <Paper
        sx={(theme) => ({
          padding: theme.spacing(1.5),
          cursor: "pointer",
        })}
      >
        <ColumnGrid
          container
          rowSpacing={1}
          sx={{
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Grid
            container
            direction="row"
            spacing={1}
            sx={{
              justifyContent: "center",
            }}
          >
            {!isTrainedOnlyCard && (
              <Grid size={4}>
                <CardThumb cardId={data.id} />
              </Grid>
            )}
            {isTrainableCard && (
              <Grid size={4}>
                <CardThumb cardId={data.id} trained />
              </Grid>
            )}
          </Grid>
          <Grid style={{ width: "100%" }}>
            <ColumnGrid container rowSpacing={0.5}>
              <Grid>
                <ContentTrans
                  contentKey={`card_prefix:${data.id}`}
                  original={data.prefix}
                  originalProps={{
                    variant: "body1",
                    align: "center",
                  }}
                  translatedProps={{
                    variant: "body1",
                    align: "center",
                  }}
                />
              </Grid>
              <Grid>
                <Typography
                  variant="body2"
                  align="center"
                  color="textSecondary"
                >
                  {getCharaName(data.characterId)}
                </Typography>
              </Grid>
            </ColumnGrid>
          </Grid>
        </ColumnGrid>
      </Paper>
    </SpoilerCard>
  );
};

export default ComfyView;
