import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardMedia,
  Chip,
  Grid,
  Skeleton,
  Typography,
} from "@mui/material";
import { Link } from "react-router";
import {
  IMysekaiFixtureInfo,
  IMysekaiFixtureGenre,
  IMysekaiFixtureTag,
} from "../../types";
import { useCachedData } from "../../utils";
import {
  getGenreName,
  getTagNames,
  getThumbnailURL,
} from "../../utils/mysekaiFixtureUtils";
import { observer } from "mobx-react-lite";

import ColumnGrid from "../../components/styled/ColumnGrid";

const GridView: React.FC<{
  data?: IMysekaiFixtureInfo;
}> = observer(({ data }) => {
  const [thumbnailUrl, setThumbnailUrl] = useState<string>("");
  const [genres] = useCachedData<IMysekaiFixtureGenre>(
    "mysekaiFixtureMainGenres"
  );
  const [tags] = useCachedData<IMysekaiFixtureTag>("mysekaiFixtureTags");

  useEffect(() => {
    if (data) {
      void getThumbnailURL(data, setThumbnailUrl);
    }
  }, [data]);

  if (!data) {
    return (
      <Card>
        <Skeleton
          variant="rectangular"
          sx={{
            paddingTop: "100%",
            position: "relative",
          }}
        />
        <CardContent>
          <Typography variant="subtitle1">
            <Skeleton variant="text" width="90%" />
          </Typography>
          <Typography variant="body2">
            <Skeleton variant="text" width="60%" />
          </Typography>
          <Typography variant="body2">
            <Skeleton variant="text" width="40%" />
          </Typography>
        </CardContent>
      </Card>
    );
  }

  const genreName = getGenreName(data.mysekaiFixtureMainGenreId, genres);
  const tagNames = getTagNames(data.mysekaiFixtureTagGroup, tags);

  return (
    <Link
      to={`/mysekai/fixture/${data.id}`}
      style={{ textDecoration: "none", color: "inherit", display: "block" }}
    >
      <Card style={{ cursor: "pointer" }}>
        <CardMedia
          image={thumbnailUrl}
          title={data.name}
          sx={{
            paddingTop: "100%",
            position: "relative",
          }}
        />
        <CardContent style={{ paddingBottom: "16px" }}>
          <ColumnGrid container spacing={1}>
            <Grid>
              <Typography
                variant="subtitle1"
                component="h2"
                sx={{
                  display: "-webkit-box",
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: "vertical",
                  overflow: "hidden",
                  lineHeight: 1.2,
                }}
              >
                {data.name}
              </Typography>
            </Grid>
            <Grid>
              <Typography variant="body2" color="textSecondary">
                {genreName}
              </Typography>
            </Grid>
            {tagNames.length > 0 && (
              <Grid>
                <Grid
                  container
                  spacing={0.5}
                  sx={{
                    display: "-webkit-box",
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: "vertical",
                    overflow: "hidden",
                  }}
                >
                  {tagNames.map((tagName, index) => (
                    <Grid key={index}>
                      <Chip
                        label={tagName}
                        size="small"
                        variant="outlined"
                        sx={{
                          fontSize: "0.7rem",
                          height: "20px",
                          maxWidth: "160px",
                          "& .MuiChip-label": {
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          },
                        }}
                      />
                    </Grid>
                  ))}
                </Grid>
              </Grid>
            )}
          </ColumnGrid>
        </CardContent>
      </Card>
    </Link>
  );
});

export default GridView;
