import { Card, CardContent, Typography, Grid } from "@mui/material";
import { Skeleton } from "@mui/material";
import React, { Fragment } from "react";
import { IHonorInfo } from "../../types.d";
import { ContentTrans } from "../../components/helpers/ContentTrans";
import DegreeImage from "../../components/widgets/DegreeImage";

import ColumnGrid from "../../components/styled/ColumnGrid";

interface Props {
  data?: IHonorInfo;
}

const GridView = ({ data }: Props) => {
  if (!data) {
    // loading
    return (
      <Card>
        <Skeleton variant="rectangular"></Skeleton>
        <CardContent>
          <Typography variant="subtitle1">
            <Skeleton variant="text" width="90%"></Skeleton>
          </Typography>
          <Typography variant="body2">
            <Skeleton variant="text" width="40%"></Skeleton>
          </Typography>
        </CardContent>
      </Card>
    );
  }
  return (
    <Fragment>
      <Card style={{ cursor: "pointer" }}>
        <CardContent>
          <DegreeImage honorId={data.id} type="mission_reward" />
        </CardContent>
        <CardContent>
          <ColumnGrid container spacing={1}>
            <Grid>
              <ContentTrans
                contentKey={`honor_name:${data.name}`}
                original={data.name}
                originalProps={{
                  variant: "subtitle1",
                }}
                translatedProps={{
                  variant: "subtitle1",
                }}
              />
            </Grid>
          </ColumnGrid>
        </CardContent>
      </Card>
    </Fragment>
  );
};

export default GridView;
