import {
  Dialog,
  DialogContent,
  Grid,
  Typography,
  Divider,
} from "@mui/material";
import React, { Fragment, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { HonorLevel, IHonorGroup, IHonorInfo } from "../../types.d";
import { useCachedData } from "../../utils";
import { ContentTrans } from "../../components/helpers/ContentTrans";
import DegreeImage from "../../components/widgets/DegreeImage";

/** Label on the left, value on the right; one line of a detail dialog. */
export const DetailRow: React.FC<{
  label: React.ReactNode;
  children?: React.ReactNode;
}> = ({ label, children }) => (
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
      {label}
    </Typography>
    {children}
  </Grid>
);

/** Detail row whose value is right-aligned translatable content. */
export const DetailContentTransRow: React.FC<{
  label: React.ReactNode;
  contentKey: string;
  original: string;
}> = ({ label, contentKey, original }) => (
  <DetailRow label={label}>
    <ContentTrans
      contentKey={contentKey}
      original={original}
      originalProps={{
        align: "right",
      }}
      translatedProps={{
        align: "right",
      }}
    />
  </DetailRow>
);

/** Detail row with fixed label/value columns for longer values. */
export const DetailDescriptionRow: React.FC<{
  label: React.ReactNode;
  children?: React.ReactNode;
}> = ({ label, children }) => (
  <Grid
    container
    direction="row"
    wrap="nowrap"
    sx={{
      justifyContent: "space-between",
      alignItems: "center",
    }}
  >
    <Grid size={{ xs: 3, md: 2 }}>
      <Typography variant="subtitle1" style={{ fontWeight: 600 }}>
        {label}
      </Typography>
    </Grid>
    <Grid size={{ xs: 8, md: 9 }}>{children}</Grid>
  </Grid>
);

/** Level and description rows of one honor level. */
export const HonorLevelRows: React.FC<{ level: HonorLevel }> = ({ level }) => {
  const { t } = useTranslation();

  return (
    <Fragment>
      <DetailRow label={t("common:level")}>
        <Typography>{level.level}</Typography>
      </DetailRow>
      <Divider style={{ margin: "1% 0" }} />
      <DetailDescriptionRow label={t("common:description")}>
        <Typography align="right">{level.description}</Typography>
      </DetailDescriptionRow>
    </Fragment>
  );
};

const DetailDialog: React.FC<{
  open: boolean;
  onClose: (event: object, reason: "backdropClick" | "escapeKeyDown") => void;
  data?: IHonorInfo;
}> = ({ open, onClose, data }) => {
  const { t } = useTranslation();

  const [honors] = useCachedData<IHonorInfo>("honors");
  const [honorGroups] = useCachedData<IHonorGroup>("honorGroups");

  const [honorGroup, setHonorGroup] = useState<IHonorGroup>();

  useEffect(() => {
    if (honors && honors.length && honorGroups && honorGroups.length && data) {
      const honorGroup = honorGroups.find((hg) => hg.id === data.groupId)!;
      setHonorGroup(honorGroup);
    }
  }, [honors, honorGroups, data]);

  return honorGroup && data ? (
    <Dialog open={open} onClose={onClose} fullWidth>
      <DialogContent>
        <Grid container spacing={2}>
          <Grid
            container
            sx={{
              justifyContent: "center",
            }}
          >
            <DegreeImage honorId={data.id} type="mission_reward" />
          </Grid>
        </Grid>
        <DetailRow label={t("common:id")}>
          <Typography>{data.id}</Typography>
        </DetailRow>
        <Divider style={{ margin: "1% 0" }} />
        <DetailContentTransRow
          label={t("common:title")}
          contentKey={`honor_name:${data.name}`}
          original={data.name}
        />
        <Divider style={{ margin: "1% 0" }} />
        <DetailContentTransRow
          label={t("honor:honor_group")}
          contentKey={`honorGroup_name:${honorGroup.id}`}
          original={honorGroup.name}
        />
        {!!data.honorRarity && <Divider style={{ margin: "1% 0" }} />}
        {!!data.honorRarity && (
          <DetailRow label={t("common:rarity")}>
            <Typography>{t(`honor:rarity.${data.honorRarity}`)}</Typography>
          </DetailRow>
        )}
        <Divider style={{ margin: "1% 0" }} />
        {data.levels.map((level) => (
          <Fragment key={level.level}>
            <HonorLevelRows level={level} />
            {!!level.honorRarity && <Divider style={{ margin: "1% 0" }} />}
            {!!level.honorRarity && (
              <DetailRow label={t("common:rarity")}>
                <Typography>
                  {t(`honor:rarity.${level.honorRarity}`)}
                </Typography>
              </DetailRow>
            )}
            {!!level.assetbundleName && <Divider style={{ margin: "1% 0" }} />}
            {!!level.assetbundleName && (
              <DetailRow label={t("common:rewards")}>
                <Grid size={6}>
                  <DegreeImage
                    honorId={data.id}
                    honorLevel={level.level}
                    type="mission_reward"
                  />
                </Grid>
              </DetailRow>
            )}
            <Divider style={{ margin: "1% 0" }} />
          </Fragment>
        ))}
      </DialogContent>
    </Dialog>
  ) : null;
};

export default DetailDialog;
