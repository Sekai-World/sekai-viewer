import { Chip, Grid, LinearProgress, Paper, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { SnippetAction, ServerRegion } from "../../types.d";
import {
  useScenarioInfo,
  useProcessedScenarioDataForText,
} from "../../utils/storyLoader";
import { ReleaseCondTrans } from "../../components/helpers/ContentTrans";
import { Sound, SpecialEffect, Talk } from "./StoryReaderSnippet";
import MysekaiStoryDisplay from "./MysekaiStoryDisplay";
import Image from "../../components/helpers/Image";
import ContainerContent from "../../components/styled/ContainerContent";
import { useAlertSnackbar } from "../../utils";

type ProcessedScenarioData = Awaited<
  ReturnType<ReturnType<typeof useProcessedScenarioDataForText>>
>;

const StoryReaderContent: React.FC<{
  storyType: string;
  storyId: string;
  region: ServerRegion;
}> = ({ storyType, storyId, region }) => {
  const { t } = useTranslation();
  const getScenarioInfo = useScenarioInfo();
  const getProcessedScenarioDataForText = useProcessedScenarioDataForText();
  const { showError } = useAlertSnackbar();

  const [bannerUrl, setBannerUrl] = useState<string>("");
  const [chapterTitle, setChapterTitle] = useState<string>("");
  const [episodeTitle, setEpisodeTitle] = useState<string>("");
  const [scenarioData, setScenarioData] = useState<ProcessedScenarioData>({
    actions: [],
    characters: [],
  });
  const [releaseConditionId, setReleaseConditionId] = useState<number>(0);

  useEffect(() => {
    setScenarioData({
      actions: [],
      characters: [],
    });
    getScenarioInfo(storyType, storyId, region)
      .then((info) => {
        if (info) {
          if (info.bannerUrl) setBannerUrl(info.bannerUrl);
          if (info.chapterTitle) setChapterTitle(info.chapterTitle);
          if (info.episodeTitle) setEpisodeTitle(info.episodeTitle);
          if (info.releaseConditionId)
            setReleaseConditionId(info.releaseConditionId);
          return getProcessedScenarioDataForText(info);
        }
      })
      .then((data) => {
        if (data) setScenarioData(data);
      })
      .catch((err) => {
        if (err instanceof Error) showError(err.message);
      });
  }, [
    storyType,
    storyId,
    region,
    getScenarioInfo,
    getProcessedScenarioDataForText,
    showError,
  ]);

  return (
    <ContainerContent>
      {storyType !== "areaTalk" && storyType !== "mysekaiTalk" && (
        <Paper sx={(theme) => ({ padding: theme.spacing(1.5, 0) })}>
          <Grid
            container
            spacing={1}
            sx={{
              justifyContent: "space-around",
            }}
          >
            <Grid
              size={{
                xs: storyType === "charaStory" ? 6 : 8,
                sm: storyType === "charaStory" ? 3 : 4,
                lg: storyType === "charaStory" ? 2 : 3,
              }}
            >
              <Image src={bannerUrl} bgColor="" />
            </Grid>
            <Grid size={{ xs: 12, sm: 6 }}>
              <Grid
                container
                spacing={1}
                style={{ height: "100%" }}
                sx={{
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {chapterTitle ? (
                  <Grid size={12}>
                    <Typography align="center">{chapterTitle}</Typography>
                  </Grid>
                ) : null}
                <Grid size={12}>
                  <Typography align="center">{episodeTitle}</Typography>
                </Grid>
                {releaseConditionId ? (
                  <Grid size={12}>
                    <Grid
                      container
                      spacing={1}
                      sx={{
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Grid>
                        <Chip label={t("common:releaseCondition")} />
                      </Grid>
                      <Grid>
                        <ReleaseCondTrans
                          releaseCondId={releaseConditionId}
                          originalProps={{ align: "center" }}
                          translatedProps={{ align: "center" }}
                        />
                      </Grid>
                    </Grid>
                  </Grid>
                ) : null}
              </Grid>
            </Grid>
          </Grid>
        </Paper>
      )}
      {!scenarioData.actions.length && storyType !== "mysekaiTalk" && (
        <LinearProgress variant="indeterminate" />
      )}
      {storyType === "mysekaiTalk" ? (
        <MysekaiStoryDisplay storyId={storyId} />
      ) : (
        scenarioData.actions.map((action, idx) => {
          switch (action.type) {
            case SnippetAction.Talk:
              return (
                <Talk
                  key={`action-${idx}`}
                  characterId={action.chara.id}
                  characterName={action.chara.name}
                  text={action.body}
                  voiceUrl={action.voice}
                />
              );
            case SnippetAction.SpecialEffect:
              return (
                <SpecialEffect
                  key={`action-${idx}`}
                  seType={action.seType}
                  text={action.body}
                  resource={action.resource}
                />
              );
            case SnippetAction.Sound:
              return (
                <Sound
                  key={`action-${idx}`}
                  hasBgm={action.hasBgm}
                  hasSe={action.hasSe}
                  voiceUrl={action.hasBgm ? action.bgm : action.se}
                />
              );
            default:
              return null;
          }
        })
      )}
    </ContainerContent>
  );
};

export default StoryReaderContent;
