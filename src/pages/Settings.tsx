import {
  // Button,
  // Container,
  FormControl,
  FormControlLabel,
  FormLabel,
  Grid,
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Paper,
  Radio,
  RadioGroup,
  Stack,
  Switch,
  TextField,
  Button,
  Typography,
} from "@mui/material";
import Brightness4 from "~icons/mdi/brightness-4";
import Brightness7 from "~icons/mdi/brightness-7";
import BrightnessAuto from "~icons/mdi/brightness-auto";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import React, { Fragment, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  DisplayModeType,
  ContentTransModeType,
  ServerRegion,
} from "../types.d";
import { useRemoteLanguages } from "../utils/apiClient";
import { useAssetI18n } from "../utils/i18n";
import { useRootStore } from "../stores/root";
import { observer } from "mobx-react-lite";
import TypographyHeader from "../components/styled/TypographyHeader";
import {
  getDefaultModelForProvider,
  getDefaultEndpointForProvider,
} from "../utils/llmClient";
import { GraphRAGSettingsDialog } from "./graph-rag/settings";

import ColumnGrid from "../components/styled/ColumnGrid";

// const RegionDetect = () => {
//   const { t } = useTranslation();
//   const { showError } = useAlertSnackbar();

//   const [clientRegion, setClientRegion] = useState("unknown");
//   const [isDetecting, setIsDetecting] = useState(false);

//   useEffect(() => {
//     localforage
//       .getItem<string>("country")
//       .then((value) => setClientRegion(value || "unknown"));
//     return () => {
//       setClientRegion("unknown");
//     };
//   }, []);

//   const doDetect = useCallback<
//     React.MouseEventHandler<HTMLButtonElement>
//   >(async () => {
//     setIsDetecting(true);

//     try {
//       const country =
//         (
//           await axios.get<{ data: { country: string } }>(
//             `${import.meta.env.VITE_API_BACKEND_BASE}/country`
//           )
//         ).data.data.country || "unknown";
//       setClientRegion(country);
//       localforage.setItem<string>("country", country);
//     } catch (error) {
//       showError(t("common:detectionFailedPrompt"));
//       setClientRegion("unknown");
//       localforage.setItem<string>("country", "unknown");
//     }

//     setIsDetecting(false);
//   }, [showError, t]);

//   return (
//     <Grid container alignItems="center" spacing={2}>
//       <Grid item>
//         <Typography>{clientRegion}</Typography>
//       </Grid>
//       <Grid item>
//         <LoadingButton
//           loading={isDetecting}
//           startIcon={<IconRefresh />}
//           onClick={doDetect}
//         ></LoadingButton>
//       </Grid>
//     </Grid>
//   );
// };

const Settings = observer(() => {
  const { t, i18n } = useTranslation();
  const { assetI18n } = useAssetI18n();
  const {
    settings: {
      lang,
      displayMode,
      contentTransMode,
      languages,
      isShowSpoiler,
      isSpoilerMosaicked,
      region,
      // LLM Translation Settings
      enableLlmTranslation,
      llmTranslationProvider,
      llmConfigs,
      targetLanguage,
      showOriginalText,
      additionalSystemPrompt,
      setLang,
      setDisplayMode,
      setContentTransMode,
      setLanguages,
      setIsShowSpoiler,
      setIsSpoilerMosaicked,
      setRegion,
      // LLM Translation Actions
      setEnableLlmTranslation,
      setLlmTranslationProvider,
      setLlmModel,
      setLlmApiKey,
      setLlmApiEndpoint,
      setTargetLanguage,
      setShowOriginalText,
      setAdditionalSystemPrompt,
    },
  } = useRootStore();
  const { languages: remoteLanguages, isLoading, error } = useRemoteLanguages();

  // Graph RAG dialog state
  const [graphRAGDialogOpen, setGraphRAGDialogOpen] = useState(false);
  const [llmSettingsExpanded, setLlmSettingsExpanded] = useState(false);

  const providerLabel =
    llmTranslationProvider === "openai-compatible"
      ? "OpenAI compatible"
      : llmTranslationProvider === "anthropic"
        ? "Anthropic"
        : "Gemini";

  useEffect(() => {
    if (!isLoading && !error) {
      setLanguages(remoteLanguages);
      if (!remoteLanguages.find((rl) => rl.code === lang)) {
        // try setting correct language code
        if (remoteLanguages.find((rl) => rl.code === lang.split("-")[0])) {
          setLang(lang.split("-")[0]);
        }
      }
    }
  }, [error, isLoading, lang, remoteLanguages, setLang, setLanguages]);

  return (
    <Fragment>
      <TypographyHeader>{t("common:settings.title")}</TypographyHeader>
      <br />
      <ColumnGrid container>
        <Grid>
          <FormControl component="fieldset" style={{ margin: "1% 0" }}>
            <FormLabel component="legend">
              {t("common:serverRegionSelect")}
            </FormLabel>
            <RadioGroup
              row
              aria-label="show translated"
              value={region}
              onChange={(e, v) => setRegion(v as ServerRegion)}
            >
              <FormControlLabel
                value="jp"
                control={<Radio />}
                label={t("common:serverRegion.jp") as string}
              ></FormControlLabel>
              <FormControlLabel
                value="tw"
                control={<Radio />}
                label={t("common:serverRegion.tw") as string}
              ></FormControlLabel>
              <FormControlLabel
                value="en"
                control={<Radio />}
                label={t("common:serverRegion.en") as string}
              ></FormControlLabel>
              <FormControlLabel
                value="kr"
                control={<Radio />}
                label={t("common:serverRegion.kr") as string}
              ></FormControlLabel>
              <FormControlLabel
                value="cn"
                control={<Radio />}
                label={t("common:serverRegion.cn") as string}
              ></FormControlLabel>
            </RadioGroup>
          </FormControl>
        </Grid>
        <Grid>
          <FormControl component="fieldset" style={{ margin: "1% 0" }}>
            <FormLabel component="legend">{t("common:language")}</FormLabel>
            <RadioGroup
              row
              aria-label="language"
              value={lang}
              onChange={(e, v) => {
                // i18n.loadLanguages([v]);
                // assetI18n.loadLanguages([v]);
                void i18n.changeLanguage(v);
                void assetI18n.changeLanguage(v);
                setLang(v);
              }}
            >
              {languages
                .filter((lang) => lang.enabled)
                .map((lang) => (
                  <FormControlLabel
                    key={lang.id}
                    value={lang.code}
                    control={<Radio />}
                    label={lang.name}
                  ></FormControlLabel>
                ))}
            </RadioGroup>
          </FormControl>
        </Grid>
        <Grid>
          <FormControl component="fieldset" style={{ margin: "1% 0" }}>
            <FormLabel component="legend">{t("common:darkmode")}</FormLabel>
            <RadioGroup
              row
              aria-label="dark mode"
              value={displayMode}
              onChange={(e, v) => setDisplayMode(v as DisplayModeType)}
            >
              <FormControlLabel
                value="dark"
                control={<Radio />}
                label={<Brightness4 />}
              ></FormControlLabel>
              <FormControlLabel
                value="light"
                control={<Radio />}
                label={<Brightness7 />}
              ></FormControlLabel>
              <FormControlLabel
                value="auto"
                control={<Radio />}
                label={<BrightnessAuto />}
              ></FormControlLabel>
            </RadioGroup>
          </FormControl>
        </Grid>
        <Grid>
          <FormControl component="fieldset" style={{ margin: "1% 0" }}>
            <FormLabel component="legend">
              {t("common:contentTranslationMode.title")}
            </FormLabel>
            <RadioGroup
              row
              aria-label="show translated"
              value={contentTransMode}
              onChange={(e, v) =>
                setContentTransMode(v as ContentTransModeType)
              }
            >
              <FormControlLabel
                value="original"
                control={<Radio />}
                label={t("common:contentTranslationMode.original") as string}
              ></FormControlLabel>
              <FormControlLabel
                value="translated"
                control={<Radio />}
                label={t("common:contentTranslationMode.translated") as string}
              ></FormControlLabel>
              <FormControlLabel
                value="both"
                control={<Radio />}
                label={t("common:contentTranslationMode.both") as string}
              ></FormControlLabel>
            </RadioGroup>
          </FormControl>
        </Grid>
      </ColumnGrid>
      <br />
      <TypographyHeader>{t("common:miscs")}</TypographyHeader>
      <ColumnGrid container>
        <Grid>
          <FormControl component="fieldset" style={{ margin: "1% 0" }}>
            <FormLabel component="legend">
              {t("common:spoilerContent")}
            </FormLabel>
            <FormControlLabel
              control={
                <Switch
                  checked={isShowSpoiler}
                  onChange={(e, v) => setIsShowSpoiler(v)}
                  name="checkedA"
                />
              }
              label={t("common:show") as string}
            />
          </FormControl>
        </Grid>
        <Grid>
          <FormControl component="fieldset" style={{ margin: "1% 0" }}>
            <FormLabel component="legend">
              {t("common:spoilerContentMosaicked")}
            </FormLabel>
            <FormControlLabel
              control={
                <Switch
                  checked={isSpoilerMosaicked}
                  onChange={(e, v) => setIsSpoilerMosaicked(v)}
                  name="checkedB"
                />
              }
              label={t("common:show") as string}
            />
          </FormControl>
        </Grid>
      </ColumnGrid>
      <br />
      <TypographyHeader>{t("common:settings.llm.title")}</TypographyHeader>
      <ColumnGrid container spacing={2}>
        <Grid>
          <FormControl component="fieldset">
            <FormLabel component="legend">
              {t("common:settings.llm.enable")}
            </FormLabel>
            <FormControlLabel
              control={
                <Switch
                  checked={enableLlmTranslation}
                  onChange={(e, v) => setEnableLlmTranslation(v)}
                />
              }
              label={t("common:settings.llm.enableDescription") as string}
            />
          </FormControl>
        </Grid>

        {enableLlmTranslation && (
          <>
            <Grid>
              <Accordion
                expanded={llmSettingsExpanded}
                onChange={(_, expanded) => setLlmSettingsExpanded(expanded)}
                disableGutters
                variant="outlined"
                sx={{
                  borderRadius: 2,
                  "&::before": { display: "none" },
                  transition: "border-color 150ms",
                  "&:hover": { borderColor: "primary.light" },
                }}
              >
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="subtitle2"
                      sx={{
                        fontWeight: 600,
                      }}
                    >
                      {t("common:settings.llm.provider")}
                    </Typography>
                    <Typography
                      variant="body2"
                      noWrap
                      sx={{
                        color: "text.secondary",
                      }}
                    >
                      {providerLabel} ·{" "}
                      {llmConfigs[llmTranslationProvider].model ||
                        getDefaultModelForProvider(llmTranslationProvider)}
                    </Typography>
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  <ColumnGrid container spacing={2}>
                    <Grid>
                      <FormControl component="fieldset" fullWidth>
                        <FormLabel component="legend">
                          {t("common:settings.llm.provider")}
                        </FormLabel>
                        <RadioGroup
                          row
                          value={llmTranslationProvider}
                          onChange={(_, v) =>
                            setLlmTranslationProvider(
                              v as "openai-compatible" | "anthropic" | "gemini"
                            )
                          }
                        >
                          <FormControlLabel
                            value="openai-compatible"
                            control={<Radio />}
                            label="OpenAI compatible"
                          />
                          <FormControlLabel
                            value="anthropic"
                            control={<Radio />}
                            label="Anthropic"
                          />
                          <FormControlLabel
                            value="gemini"
                            control={<Radio />}
                            label="Gemini"
                          />
                        </RadioGroup>
                      </FormControl>
                    </Grid>
                    <Grid>
                      <TextField
                        fullWidth
                        label={t("common:settings.llm.model")}
                        value={llmConfigs[llmTranslationProvider].model}
                        onChange={(e) =>
                          setLlmModel(llmTranslationProvider, e.target.value)
                        }
                        placeholder={getDefaultModelForProvider(
                          llmTranslationProvider
                        )}
                        helperText={t("common:settings.llm.modelDescription", {
                          defaultModel: getDefaultModelForProvider(
                            llmTranslationProvider
                          ),
                        })}
                      />
                    </Grid>
                    <Grid>
                      <TextField
                        fullWidth
                        label={t("common:settings.llm.apiKey")}
                        type="password"
                        value={llmConfigs[llmTranslationProvider].apiKey}
                        onChange={(e) =>
                          setLlmApiKey(llmTranslationProvider, e.target.value)
                        }
                        helperText={t("common:settings.llm.apiKeyDescription")}
                      />
                    </Grid>
                    <Grid>
                      <TextField
                        fullWidth
                        label={t("common:settings.llm.apiEndpoint")}
                        value={llmConfigs[llmTranslationProvider].endpoint}
                        onChange={(e) =>
                          setLlmApiEndpoint(
                            llmTranslationProvider,
                            e.target.value
                          )
                        }
                        placeholder={getDefaultEndpointForProvider(
                          llmTranslationProvider,
                          llmConfigs[llmTranslationProvider].model
                        )}
                        helperText={t(
                          "common:settings.llm.apiEndpointDescription"
                        )}
                      />
                    </Grid>
                  </ColumnGrid>
                </AccordionDetails>
              </Accordion>
            </Grid>

            <Grid>
              <TextField
                fullWidth
                label={t("common:settings.llm.targetLanguage")}
                value={targetLanguage}
                onChange={(e) => setTargetLanguage(e.target.value)}
                helperText={t("common:settings.llm.targetLanguageDescription")}
              />
            </Grid>

            <Grid>
              <TextField
                fullWidth
                multiline
                minRows={3}
                maxRows={8}
                label={t("common:settings.llm.additionalSystemPrompt")}
                value={additionalSystemPrompt}
                onChange={(e) => setAdditionalSystemPrompt(e.target.value)}
                helperText={t(
                  "common:settings.llm.additionalSystemPromptDescription"
                )}
              />
            </Grid>

            <Grid>
              <FormControl component="fieldset">
                <FormLabel component="legend">
                  {t("common:settings.llm.displayOptions")}
                </FormLabel>
                <FormControlLabel
                  control={
                    <Switch
                      checked={showOriginalText}
                      onChange={(e, v) => setShowOriginalText(v)}
                    />
                  }
                  label={t("common:settings.llm.displayOptionsDescription")}
                />
              </FormControl>
            </Grid>

            {region === "jp" && (
              <Grid>
                <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={1.5}
                    sx={{
                      alignItems: { xs: "stretch", sm: "center" },
                    }}
                  >
                    <AccountTreeIcon color="primary" />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="subtitle2"
                        sx={{
                          fontWeight: 600,
                        }}
                      >
                        Knowledge Graph
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{
                          color: "text.secondary",
                        }}
                      >
                        Add story context to translations with character and
                        event relationships.
                      </Typography>
                    </Box>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => setGraphRAGDialogOpen(true)}
                      sx={{ flexShrink: 0 }}
                    >
                      Manage
                    </Button>
                  </Stack>
                </Paper>
              </Grid>
            )}
          </>
        )}
      </ColumnGrid>

      {/* Graph RAG Settings Dialog */}
      {region === "jp" && (
        <GraphRAGSettingsDialog
          open={graphRAGDialogOpen}
          onClose={() => setGraphRAGDialogOpen(false)}
        />
      )}
    </Fragment>
  );
});

export default Settings;
