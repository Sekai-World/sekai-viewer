import { Typography, Grid, Container, Paper } from "@mui/material";
import { Skeleton } from "@mui/material";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { IVirtualLiveInfo } from "../../types.d";
import { getRemoteAssetURL } from "../../utils";
import { useAssetI18n } from "../../utils/i18n";
import { ContentTrans } from "../../components/helpers/ContentTrans";
import Image from "../../components/helpers/Image";
import { observer } from "mobx-react-lite";
import { useRootStore } from "../../stores/root";
import SpoilerCard from "../../components/helpers/SpoilerCard";
import AgendaBox from "../../components/styled/AgendaBox";
import AgendaPaper from "../../components/styled/AgendaPaper";

import ColumnGrid from "../../components/styled/ColumnGrid";

const AgendaView: React.FC<{ data?: IVirtualLiveInfo }> = observer(
  ({ data }) => {
    const { t } = useTranslation();
    const { getTranslated } = useAssetI18n();
    const { region } = useRootStore();

    const [virtualLiveLogo, setVirtualLiveLogo] = useState<string>("");

    useEffect(() => {
      if (data) {
        void getRemoteAssetURL(
          `virtual_live/select/banner/${data.assetbundleName}/${data.assetbundleName}.png`,
          setVirtualLiveLogo,
          "minio",
          region
        );
      }
    }, [data, region]);

    if (!data) {
      // loading
      return (
        <Container maxWidth="md">
          <Grid
            container
            spacing={2}
            component={Paper}
            sx={(theme) => ({ margin: theme.spacing("1%", 0) })}
          >
            <Grid
              container
              size={{ xs: 12, md: 4 }}
              sx={{
                alignItems: "center",
              }}
            >
              <Skeleton
                variant="rectangular"
                sx={() => ({
                  backgroundSize: "contain",
                  paddingTop: "30%",
                  width: "100%",
                })}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 8 }}>
              <ColumnGrid container spacing={1}>
                <Typography variant="subtitle1">
                  <Skeleton variant="text" width="90%"></Skeleton>
                </Typography>
                <Typography variant="body2">
                  <Skeleton variant="text" width="40%"></Skeleton>
                </Typography>
              </ColumnGrid>
            </Grid>
          </Grid>
        </Container>
      );
    }
    return (
      <SpoilerCard
        releaseTime={new Date(data.startAt)}
        toPath={"/virtual_live/" + data.id}
        component={AgendaBox}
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
            <Grid size={{ xs: 12, md: 4 }}>
              <Image
                src={virtualLiveLogo}
                alt={getTranslated(`virtualLive_name:${data.id}`, data.name)}
                // aspectRatio={3.2562}
                bgColor=""
              ></Image>
            </Grid>
            <Grid size={{ xs: 12, md: 8 }}>
              <ColumnGrid container columnSpacing={1}>
                <Grid>
                  <ContentTrans
                    contentKey={`virtualLive_name:${data.id}`}
                    original={data.name}
                    originalProps={{
                      variant: "subtitle1",
                    }}
                  />
                </Grid>
                <Grid container columnSpacing={1}>
                  <Grid size={12}>
                    <Typography variant="body2" color="textSecondary">
                      {t(`virtual_live:type.${data.virtualLiveType}`)}
                    </Typography>
                  </Grid>
                  <Grid>
                    <Typography
                      variant="body2"
                      color="textSecondary"
                      component="span"
                    >
                      {new Date(data.startAt).toLocaleString()}
                    </Typography>
                  </Grid>
                  <Grid>
                    <Typography
                      variant="body2"
                      color="textSecondary"
                      component="span"
                    >
                      ~
                    </Typography>
                  </Grid>
                  <Grid>
                    <Typography
                      variant="body2"
                      color="textSecondary"
                      component="span"
                    >
                      {new Date(data.endAt).toLocaleString()}
                    </Typography>
                  </Grid>
                </Grid>
              </ColumnGrid>
            </Grid>
          </Grid>
        </AgendaPaper>
      </SpoilerCard>
    );
  }
);

export default AgendaView;
