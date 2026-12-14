import { Typography, Grid } from "@mui/material";
import { Skeleton } from "@mui/material";
import React from "react";
import { useResolvedPath } from "react-router";
import { ICardInfo } from "../../types.d";
import { useCharaName } from "../../utils/i18n";
import { CardThumb } from "../../components/widgets/CardThumb";
import { ContentTrans } from "../../components/helpers/ContentTrans";
import { useCardType } from "../../utils";
import SvgSkeleton from "../../components/styled/SvgSkeleton";
import AgendaBox from "../../components/styled/AgendaBox";
import AgendaPaper from "../../components/styled/AgendaPaper";
import SpoilerCard from "../../components/helpers/SpoilerCard";

import ColumnGrid from "../../components/styled/ColumnGrid";

const AgendaView: React.FC<{ data?: ICardInfo }> = ({ data }) => {
  const { pathname: path } = useResolvedPath(".");
  const getCharaName = useCharaName();

  const { isTrainableCard, isTrainedOnlyCard } = useCardType(data);

  if (!data) {
    // loading
    return (
      <AgendaBox>
        <AgendaPaper>
          <Grid
            container
            spacing={2}
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Grid
              container
              direction="row"
              spacing={1}
              size={{ xs: 5, md: 4 }}
              sx={{
                justifyContent: "center",
              }}
            >
              <Grid size={{ xs: 12, md: 6 }}>
                <SvgSkeleton variant="rectangular" />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <SvgSkeleton variant="rectangular" />
              </Grid>
            </Grid>
            <Grid size={{ xs: 6, md: 7 }}>
              <Typography variant="body1">
                <Skeleton variant="text" width="70%"></Skeleton>
              </Typography>
              <Typography variant="body2">
                <Skeleton variant="text" width="30%"></Skeleton>
              </Typography>
            </Grid>
          </Grid>
        </AgendaPaper>
      </AgendaBox>
    );
  }
  return (
    <SpoilerCard
      component={AgendaBox}
      releaseTime={new Date(data.releaseAt ?? data.archivePublishedAt)}
      toPath={path + "/" + data.id}
    >
      <AgendaPaper>
        <Grid
          container
          spacing={2}
          sx={{
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Grid
            container
            direction="row"
            spacing={1}
            size={{ xs: 5, md: 5 }}
            sx={{
              justifyContent: "center",
            }}
          >
            {!isTrainedOnlyCard && (
              <Grid size={{ xs: 12, md: 6 }}>
                <CardThumb cardId={data.id} />
              </Grid>
            )}
            {isTrainableCard && (
              <Grid size={{ xs: 12, md: 6 }}>
                <CardThumb cardId={data.id} trained />
              </Grid>
            )}
          </Grid>
          <Grid size={{ xs: 6, md: 7 }}>
            <ColumnGrid container spacing={1}>
              <Grid>
                <ContentTrans
                  contentKey={`card_prefix:${data.id}`}
                  original={data.prefix}
                  originalProps={{ variant: "body1" }}
                  translatedProps={{ variant: "body1" }}
                />
              </Grid>
              <Grid>
                <Typography variant="body2" color="textSecondary">
                  {getCharaName(data.characterId)}
                </Typography>
              </Grid>
            </ColumnGrid>
          </Grid>
        </Grid>
      </AgendaPaper>
    </SpoilerCard>
  );
};

export default AgendaView;
