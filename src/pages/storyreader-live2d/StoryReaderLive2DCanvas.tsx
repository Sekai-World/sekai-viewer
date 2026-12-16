import React, { useState, useRef, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { CircularProgress, Typography, Stack } from "@mui/material";

import PixiStage from "../../components/pixi/PixiStage";

import { Live2DController } from "../../utils/Live2DPlayer/Live2DController";
import { LoadStatus } from "../../utils/Live2DPlayer/types.d";
import type {
  ILive2DControllerData,
  ILive2DPlayerSettings,
  ILive2DLoadProgressHandler,
} from "../../utils/Live2DPlayer/types.d";

import { useAlertSnackbar } from "../../utils";
import StoryReaderLive2DStage from "./StoryReaderLive2DStage";

//DEBUG
//import { Box, Button, TextField } from "@mui/material";
//import { SnippetAction, SpecialEffectType } from "../../types.d";
//DEBUG/

const StoryReaderLive2DCanvas: React.FC<{
  controllerData: ILive2DControllerData;
  settings: ILive2DPlayerSettings;
  stageSize: [number, number];
}> = ({ controllerData, settings, stageSize }) => {
  const { t } = useTranslation();
  const { showError, showWarning } = useAlertSnackbar();

  const wrap = useRef<HTMLDivElement>(null);
  const stage = useRef<{
    readonly controller?: Live2DController;
    reloadStage: () => void;
  }>(null);

  const [scenarioStep, setScenarioStep] = useState(0);
  const [finished, setFinished] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [autoplayWaiting, setAutoplayWaiting] = useState(false);
  const [canClick, setCanClick] = useState(true);
  const [loadStatus, setLoadStatus] = useState<LoadStatus>(LoadStatus.Ready);
  const [renderProgress, setRenderProgress] = useState<string>("");

  /**
   * next step process:
   * - triggered by user click
   *   - auto play = true or autoplayWaiting = true or playing = true
   *     - abort player / auto play delay
   *   - else
   *     - next step
   * - triggered by auto play / model load finish
   *   - playing = false -> next step
   */
  const nextStepClick = useCallback(() => {
    const controller = stage.current?.controller;
    if (!controller) return;
    if (!playing && !autoplayWaiting && scenarioStep !== -1) {
      setPlaying(true);
      void controller.step_until_checkpoint(scenarioStep).then((current) => {
        setScenarioStep(current);
        setPlaying(false);
      });
    } else {
      controller.animate.abort();
    }
    if (scenarioStep === -1) setFinished(true);
  }, [autoplayWaiting, playing, scenarioStep]);
  const nextStepAuto = useCallback(() => {
    const controller = stage.current?.controller;
    if (!controller) return;
    if (!playing && scenarioStep !== -1) {
      setPlaying(true);
      void controller.step_until_checkpoint(scenarioStep).then((current) => {
        setScenarioStep(current);
        setPlaying(false);
      });
    }
    if (scenarioStep === -1) setFinished(true);
  }, [playing, scenarioStep]);

  // autoplay listener
  useEffect(() => {
    let active = true;
    const controller = stage.current?.controller;
    if (
      controller &&
      loadStatus === LoadStatus.Loaded &&
      settings.autoplay &&
      !playing
    ) {
      setAutoplayWaiting(true);
      void controller.animate.delay(1500).then(() => {
        if (!active) return;
        active = false;
        if (stage.current?.controller !== controller) {
          setAutoplayWaiting(false);
          return;
        }
        setAutoplayWaiting(false);
        nextStepAuto();
      });
    } else {
      setAutoplayWaiting(false);
    }
    return () => {
      active = false;
    };
  }, [settings.autoplay, loadStatus, playing, nextStepAuto]);

  // warn listener
  useEffect(() => {
    const controller = stage.current?.controller;
    const warn = (msg: string) => {
      showWarning(msg);
    };
    if (
      controller &&
      loadStatus === LoadStatus.Loaded &&
      settings.showWarning
    ) {
      controller.events.on("warn", warn);
    }
    return () => {
      if (controller) {
        controller.events.off("warn", warn);
      }
    };
  }, [loadStatus, settings.showWarning, showWarning]);

  // other settings listener
  useEffect(
    () =>
      stage.current?.controller?.set_volume({
        bgm_volume: settings.bgmVolume / 100,
      }),
    [settings.bgmVolume]
  );
  useEffect(
    () =>
      stage.current?.controller?.set_volume({
        voice_volume: settings.voiceVolume / 100,
      }),
    [settings.voiceVolume]
  );
  useEffect(
    () =>
      stage.current?.controller?.set_volume({
        se_volume: settings.seVolume / 100,
      }),
    [settings.seVolume]
  );
  useEffect(
    () => stage.current?.controller?.show_ui(settings.showUI),
    [settings.showUI]
  );
  useEffect(() => {
    const controller = stage.current?.controller;
    if (controller) {
      controller.settings.text_animation = settings.textAnimation;
    }
  }, [settings.textAnimation]);

  //DEBUG
  /*
  const [inputStep, SetInputStep] = useState("");

  const info = () => {
    if (!controllerData) return null;
    let ret = "";
    const scenarioData = controllerData.scenarioData;
    ret += SnippetAction[scenarioData.Snippets[scenarioStep].Action];
    switch (scenarioData.Snippets[scenarioStep].Action) {
      case SnippetAction.Talk: {
        const sp = scenarioData.TalkData[scenarioData.Snippets[scenarioStep].ReferenceIndex];
      } break;
      case SnippetAction.CharacterLayout: {
        const sp = scenarioData.LayoutData[scenarioData.Snippets[scenarioStep].ReferenceIndex];
      } break;
      case SnippetAction.CharacterMotion: {
        const sp = scenarioData.LayoutData[scenarioData.Snippets[scenarioStep].ReferenceIndex];
      } break;
      case SnippetAction.SpecialEffect: {
        const sp = scenarioData.SpecialEffectData[scenarioData.Snippets[scenarioStep].ReferenceIndex];
        ret += " | " + SpecialEffectType[sp.EffectType];
      } break;
      case SnippetAction.Sound: {
        const sp = scenarioData.SoundData[scenarioData.Snippets[scenarioStep].ReferenceIndex];
      } break;
    }
    return ret;
  }

  function apply_action () {
    stage.current?.controller.apply_action(scenarioStep);
  }

  function abort () {
    stage.current?.controller.animate.abort();
  }

  function refresh () {
    stage.current?.reloadStage();
    setScenarioStep(0);
    setPlaying(false);
  }

  function goto () {
    setScenarioStep(parseInt(inputStep));
  }

  function handleStepChange (ev: any) {
    SetInputStep(ev.target.value);
  }
  */
  //DEBUG/

  const handlePlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (loadStatus === LoadStatus.Loaded && canClick) {
      nextStepClick();
      setCanClick(false);
      setTimeout(() => {
        setCanClick(true);
      }, 300);
    }
  };

  const handleModelLoad = (status: LoadStatus, error?: unknown) => {
    setLoadStatus(status);
    if (error !== undefined) {
      showError(error instanceof Error ? error.message : t("common:error"));
    }
    if (status === LoadStatus.Loaded) {
      const controller = stage.current?.controller;
      if (controller) {
        controller.settings.text_animation = settings.textAnimation;
        controller.set_volume({
          bgm_volume: settings.bgmVolume / 100,
          se_volume: settings.seVolume / 100,
          voice_volume: settings.voiceVolume / 100,
        });
      }
      nextStepAuto();
    }
  };

  const handleRenderProgress: ILive2DLoadProgressHandler = (
    type,
    count,
    total,
    info
  ) => {
    setRenderProgress(`${count}/${total} (${info})`);
  };

  return (
    <Stack
      direction="column"
      sx={{
        justifyContent: "flex-start",
        alignItems: "stretch",
        position: "relative",
      }}
    >
      {playing && (
        <CircularProgress
          sx={{
            position: "absolute",
            top: 2,
            left: 2,
            width: 20,
            zIndex: 1500, // same as tooltip
          }}
        />
      )}
      {loadStatus === LoadStatus.Loading && (
        <Typography>
          {`${t("story_reader_live2d:progress.load_model_to_canvas")} ${renderProgress}`}
        </Typography>
      )}
      <div ref={wrap} style={{ position: "relative" }}>
        <PixiStage
          width={stageSize[0]}
          height={stageSize[1]}
          options={{
            backgroundColor: 0xfefefe,
            antialias: true,
            autoDensity: true,
          }}
          onClick={handlePlayClick}
        >
          {controllerData && (
            <StoryReaderLive2DStage
              ref={stage}
              stageSize={stageSize}
              controllerData={controllerData}
              onModelLoad={handleModelLoad}
              onRenderProgress={handleRenderProgress}
            />
          )}
        </PixiStage>
        {finished && (
          <Stack
            sx={{
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              width: "100%",
              position: "absolute",
              top: 0,
              left: 0,
              backgroundColor: "rgba(255, 255, 255, 0.7)",
            }}
          >
            <Typography variant="h6">
              {t("story_reader_live2d:story_ended")}
            </Typography>
          </Stack>
        )}
      </div>
      {
        //DEBUG
        /*
        <Box>
          <Button variant="contained" disabled={playing} onClick={handlePlayClick}>Start Until Stop</Button>
          <Button variant="contained" onClick={apply_action}>Start</Button>
          <Button variant="contained" onClick={abort} disabled={!canClick}>Abort</Button>
          <Button variant="contained" onClick={() => setScenarioStep(scenarioStep+1)}>Step</Button>
          <Button variant="contained" onClick={() => setScenarioStep(scenarioStep-1)}>Back</Button>
          <Button variant="contained" onClick={refresh}>refresh</Button>
          <TextField variant="outlined" type="number" label="step" size="small" onChange={handleStepChange}></TextField>
          <Button variant="contained" onClick={goto}>go!</Button>
          <Typography>Current Step Index: {scenarioStep}</Typography>
          <Typography>Current Step: {info()}</Typography>
        </Box>
        */
        //DEBUG/
      }
    </Stack>
  );
};

StoryReaderLive2DCanvas.displayName = "StoryReaderLive2DCanvas";
export default StoryReaderLive2DCanvas;
