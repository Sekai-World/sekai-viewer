import {
  Avatar,
  Button,
  Card,
  Chip,
  Grid,
  styled,
  Typography,
} from "@mui/material";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { charaIcons, chibiIcons } from "../../utils/resources";
import { clickOnActivationKey } from "../../utils/keyboard";
import Image from "../../components/helpers/Image";
import MoviePlayer from "../../components/blocks/MoviePlayer";
import AudioPlayButton from "../../components/widgets/AudioPlayButton";

const CardStyled = styled(Card)(({ theme }) => ({
  margin: theme.spacing(1.5, 0),
  padding: theme.spacing(1.5, 0),
}));

const SnippetLayout: React.FC<{
  icon?: React.ReactNode;
  contentXs: number;
  label: React.ReactNode;
  audioUrl?: string;
  children?: React.ReactNode;
}> = ({ icon, contentXs, label, audioUrl, children }) => (
  <CardStyled>
    <Grid
      container
      spacing={1}
      sx={{
        alignItems: "center",
      }}
    >
      <Grid size={{ xs: 3, md: 2, lg: 1 }}>{icon}</Grid>
      <Grid size={{ xs: contentXs, md: 9, lg: 10 }}>
        <Grid container spacing={1}>
          <Grid size={12}>
            <Chip label={label} />
          </Grid>
          {children}
        </Grid>
      </Grid>
      {audioUrl ? (
        <Grid size={1}>
          <AudioPlayButton url={audioUrl} />
        </Grid>
      ) : null}
    </Grid>
  </CardStyled>
);

export const Talk: React.FC<{
  characterId: number;
  characterName: string;
  text: string;
  voiceUrl: string;
}> = ({ characterId, characterName, text, voiceUrl }) => {
  return (
    <SnippetLayout
      icon={
        <Grid
          container
          sx={{
            justifyContent: "center",
          }}
        >
          <Avatar src={charaIcons[`CharaIcon${characterId}` as "CharaIcon1"]} />
        </Grid>
      }
      contentXs={7}
      label={characterName}
      audioUrl={voiceUrl}
    >
      <Grid size={12}>
        <Typography>{text}</Typography>
      </Grid>
    </SnippetLayout>
  );
};

export const SpecialEffect: React.FC<{
  seType: string;
  text: string | undefined;
  resource: string;
}> = ({ seType, text, resource }) => {
  const { t } = useTranslation();

  const [isBGOpen, setIsBGOpen] = useState(false);
  const [isMovieOpen, setIsMovieOpen] = useState(false);

  switch (seType) {
    case "FullScreenText":
      return (
        <SnippetLayout
          contentXs={7}
          label={t("story_reader:snippet.FullScreenText")}
          audioUrl={resource}
        >
          <Grid size={12}>
            {/* Text-story SpecialEffectData.StringVal is string-typed; keep the legacy failure if malformed data violates that schema. */}
            <Typography>{text!.trimStart()}</Typography>
          </Grid>
        </SnippetLayout>
      );
    case "Telop":
      return (
        <SnippetLayout contentXs={8} label={t("story_reader:snippet.Telop")}>
          <Grid size={12}>
            {/* Text-story SpecialEffectData.StringVal is string-typed; keep the legacy failure if malformed data violates that schema. */}
            <Typography>{text!.trimStart()}</Typography>
          </Grid>
        </SnippetLayout>
      );
    case "ChangeBackground":
      return (
        <SnippetLayout
          contentXs={8}
          label={t("story_reader:snippet.ChangeBackground")}
        >
          {isBGOpen ? (
            <Grid size={12}>
              <div
                role="button"
                tabIndex={0}
                onKeyDown={clickOnActivationKey}
                onClick={() => window.open(resource, "_blank")}
              >
                <Image
                  src={resource}
                  style={{ cursor: "pointer" }}
                  bgColor=""
                  // aspectRatio={1.624}
                />
              </div>
            </Grid>
          ) : (
            <Grid size={12}>
              <Button variant="contained" onClick={() => setIsBGOpen(true)}>
                {t("story_reader:snippet.ShowBackground")}
              </Button>
            </Grid>
          )}
        </SnippetLayout>
      );
    case "Movie":
      return (
        <SnippetLayout contentXs={8} label={t("story_reader:snippet.Movie")}>
          {isMovieOpen ? (
            <Grid size={12}>
              <MoviePlayer
                path={resource}
                style={{ maxWidth: "100%" }}
                controls
              />
            </Grid>
          ) : (
            <Grid size={12}>
              <Button variant="contained" onClick={() => setIsMovieOpen(true)}>
                {t("story_reader:snippet.ShowMovie")}
              </Button>
            </Grid>
          )}
        </SnippetLayout>
      );
    default:
      return null;
  }
};

export const Sound: React.FC<{
  hasBgm: boolean;
  hasSe: boolean;
  voiceUrl: string;
}> = ({ hasBgm, hasSe, voiceUrl }) => {
  const { t } = useTranslation();

  return (
    <SnippetLayout
      contentXs={7}
      label={
        hasBgm
          ? t("story_reader:snippet.BGM")
          : hasSe
            ? t("story_reader:snippet.SE")
            : "UNKNOWN"
      }
      audioUrl={voiceUrl.endsWith("bgm00000.mp3") ? undefined : voiceUrl}
    >
      {voiceUrl.endsWith("bgm00000.mp3") ? (
        <Grid size={12}>
          <Typography>{t("story_reader:snippet.NoSound")}</Typography>
        </Grid>
      ) : null}
    </SnippetLayout>
  );
};

export const MysekaiTalk: React.FC<{
  characterId: number;
  characterName?: string;
  text: string;
  voiceUrl?: string;
}> = ({ characterId, characterName, text, voiceUrl }) => {
  return (
    <SnippetLayout
      icon={
        <Grid
          container
          sx={{
            justifyContent: "center",
          }}
        >
          <img
            src={chibiIcons[`ChibiIcon${characterId}` as "ChibiIcon1"]}
            alt={characterName}
            style={{
              width: 56,
              height: 56,
              objectFit: "cover",
              display: "block",
            }}
          />
        </Grid>
      }
      contentXs={7}
      label={characterName}
      audioUrl={voiceUrl}
    >
      <Grid size={12}>
        <Typography>{text}</Typography>
      </Grid>
    </SnippetLayout>
  );
};
