import React, { useEffect, useState } from "react";
import Image from "../helpers/Image";
import { Grid, Typography } from "@mui/material";
import { getRemoteAssetURL } from "../../utils";
import { LEGACY_GRID_NON_ITEM } from "../../utils/legacyGridCompat";

const MaterialIcon: React.FC<{
  materialId: number;
  quantity: number;
  mini?: boolean;
  justify?: string;
}> = ({ materialId, quantity, mini, justify = "flex-end" }) => {
  const [materialImage, setMaterialImage] = useState("");

  useEffect(() => {
    if (materialId) {
      void getRemoteAssetURL(
        `thumbnail/material/material${materialId}.webp`,
        setMaterialImage,
        "minio"
      );
    }

    return () => {
      setMaterialImage("");
    };
  }, [materialId]);

  return (
    <Grid
      className={LEGACY_GRID_NON_ITEM}
      container
      direction="row"
      spacing={1}
      sx={{
        alignItems: "center",
      }}
    >
      <Grid size={mini ? 4 : 12}>
        <Grid
          container
          sx={{
            justifyContent: justify,
          }}
        >
          <Grid>
            <Image
              src={materialImage}
              alt={`material ${materialId}`}
              height={mini ? 32 : 64}
              width={mini ? 32 : 64}
              bgColor=""
              duration={0}
            ></Image>
          </Grid>
        </Grid>
      </Grid>
      <Grid size={mini ? 8 : 12}>
        <Grid
          container
          sx={{
            justifyContent: justify,
          }}
        >
          <Grid>
            {!Number.isNaN(Number(quantity)) ? (
              <Typography variant="body2">{quantity}</Typography>
            ) : null}
          </Grid>
        </Grid>
      </Grid>
    </Grid>
  );
};

export default MaterialIcon;
