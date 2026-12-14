import { Typography, Grid, Paper } from "@mui/material";
import { Skeleton } from "@mui/material";
import React from "react";
import { useRouteMatch } from "react-router-dom";
import { ICardInfo } from "../../types.d";
import { useCharaName } from "../../utils/i18n";
import { CardThumb } from "../../components/widgets/CardThumb";
import { ContentTrans } from "../../components/helpers/ContentTrans";
import { useCardType } from "../../utils";
import SvgSkeleton from "../../components/styled/SvgSkeleton";
import SpoilerCard from "../../components/helpers/SpoilerCard";

const ComfyViewSkeleton = () => (
  <Paper
    sx={(theme) => ({
      padding: theme.spacing(1.5),
      cursor: "pointer",
    })}
  >
    <Grid
      container
      direction="column"
      alignItems="center"
      columnSpacing={2}
      rowSpacing={1}
      justifyContent="space-between"
    >
      <Grid container direction="row" spacing={1} justifyContent="center">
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
    </Grid>
  </Paper>
);

const ComfyView: React.FC<{ data?: ICardInfo }> = ({ data }) => {
  const { path } = useRouteMatch();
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
        <Grid
          container
          direction="column"
          alignItems="center"
          justifyContent="space-between"
          rowSpacing={1}
        >
          <Grid container direction="row" spacing={1} justifyContent="center">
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
            <Grid container direction="column" rowSpacing={0.5}>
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
            </Grid>
          </Grid>
        </Grid>
      </Paper>
    </SpoilerCard>
  );
};

export default ComfyView;
