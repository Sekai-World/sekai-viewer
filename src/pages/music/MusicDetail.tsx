import {
  Divider,
  FormControl,
  FormControlLabel,
  Grid,
  Radio,
  RadioGroup,
  Tab,
  Tabs,
  Typography,
  Switch,
  Link,
  Box,
  IconButton,
} from "@mui/material";
import { Alert } from "@mui/material";
import { TabContext, TabPanel } from "@mui/lab";
import { OpenInNew } from "@mui/icons-material";
import React, {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useParams } from "react-router";
import Viewer from "react-viewer";
import {
  IMusicAchievement,
  IMusicDanceMembers,
  IMusicDifficultyInfo,
  IMusicInfo,
  IMusicVocalInfo,
  IMusicAssetVariant,
  IOutCharaProfile,
  IMusicOriginal,
} from "../../types.d";
import {
  getRemoteAssetURL,
  useCachedData,
  useMusicTagName,
  useMusicTags,
  useMusics,
} from "../../utils";
import { formatPlayLevel } from "../../utils/playLevel";
import { getMusicJacketAsset, isExclusiveMusic } from "./musicAssets";
import { charaIcons } from "../../utils/resources";
import { Trans, useTranslation } from "react-i18next";
import { useAssetI18n, useCharaName } from "../../utils/i18n";
import { useDurationI18n } from "../../utils/i18nDuration";
import AdSenseBlock from "../../components/blocks/AdSenseBlock";
import MusicVideoPlayer from "../../components/blocks/MusicVideoPlayer";
import {
  ContentTrans,
  ReleaseCondTrans,
} from "../../components/helpers/ContentTrans";
import ResourceBox from "../../components/widgets/ResourceBox";
import AudioPlayer from "./AudioPlayer";
import { Howl } from "howler";
import { saveFile } from "../../utils/saveFile";
import Image from "../../components/helpers/Image";
import { useStrapi } from "../../utils/apiClient";
import CommentTextMultiple from "~icons/mdi/comment-text-multiple";
import Comment from "../comment/Comment";
import { trimMP3 } from "../../utils/trimMP3";
import { trimFlac } from "../../utils/trimFlac";
import { observer } from "mobx-react-lite";
import { useRootStore } from "../../stores/root";
import { assetUrl } from "../../utils/urls";
import TypographyCaption from "../../components/styled/TypographyCaption";
import TypographyHeader from "../../components/styled/TypographyHeader";
import ContainerContent from "../../components/styled/ContainerContent";
import PaperContainer from "../../components/styled/PaperContainer";
import EmbedVideoPlayer from "../../components/blocks/EmbedVideoPlayer";
import { addID3Tags } from "../../utils/mp3";
import { addFlacTags } from "../../utils/flac";

import ColumnGrid, { ColumnGridOut } from "../../components/styled/ColumnGrid";
import { ClickableArea } from "../../components/helpers/ClickableArea";

const MusicDetail: React.FC<unknown> = observer(() => {
  const { t } = useTranslation();
  const { getTranslated } = useAssetI18n();
  const {
    settings: { contentTransMode },
    region,
  } = useRootStore();
  const [, humanizeDurationShort] = useDurationI18n();
  const getCharaName = useCharaName();
  const getOriginalCharaName = useCharaName("original");
  const musicTagToName = useMusicTagName(contentTransMode);
  const { getMusic } = useStrapi();

  const [musics] = useMusics();
  const [musicDiffis] =
    useCachedData<IMusicDifficultyInfo>("musicDifficulties");
  const { musicTags, musicVocals } = useMusicTags();
  const [outCharas] = useCachedData<IOutCharaProfile>("outsideCharacters");
  const [danceMembers] = useCachedData<IMusicDanceMembers>("musicDanceMembers");
  const [musicAchievements] =
    useCachedData<IMusicAchievement>("musicAchievements");
  const [musicOriginals] = useCachedData<IMusicOriginal>("musicOriginals");
  const [musicAssetVariants] =
    useCachedData<IMusicAssetVariant>("musicAssetVariants");

  const { musicId } = useParams() as { musicId: string };

  const [visible, setVisible] = useState<boolean>(false);
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [music, setMusic] = useState<IMusicInfo>();
  const [musicVocal, setMusicVocal] = useState<IMusicVocalInfo[]>([]);
  const [musicVocalTypes, setMusicVocalTypes] = useState<string[]>([]);
  const [musicDanceMember, setMusicDanceMember] =
    useState<IMusicDanceMembers>();
  const [musicOriginal, setMusicOriginal] = useState<IMusicOriginal>();
  const [selectedPreviewVocalType, setSelectedPreviewVocalType] =
    useState<number>(0);
  const [selectedVocalType, setSelectedVocalType] = useState<number>(0);
  const [vocalPreviewVal, setVocalPreviewVal] = useState<string>("1");
  const [vocalDisabled, setVocalDisabled] = useState<boolean>(false);
  const [difficulties, setDifficulties] = useState<IMusicDifficultyInfo[]>([]);
  const [diffiInfoTabVal, setDiffiInfoTabVal] = useState<string>("4");
  const [actualPlaybackTime, setActualPlaybackTime] = useState<string>("");
  const [trimSilence, setTrimSilence] = useState<boolean>(true);
  const [longMusicPlaybackURL, setLongMusicPlaybackURL] = useState<
    string | undefined
  >();
  const [shortMusicPlaybackURL, setShortMusicPlaybackURL] = useState<
    string | undefined
  >();
  const [musicVideoURL, setMusicVideoURL] = useState<string>("");
  const [musicCommentId, setMusicCommentId] = useState<number>(0);
  const [format, setFormat] = useState<"mp3" | "flac" | "wav">("mp3");
  const [isExclusiveSong, setIsExclusiveSong] = useState(false);

  const videoChoices = useMemo(
    () =>
      (music?.categories ?? [])
        .map((category, index) => {
          const categoryName =
            typeof category === "string"
              ? category
              : category.musicCategoryName;
          return {
            categoryName,
            index,
            musicAssetVariantId:
              typeof category === "string"
                ? undefined
                : category.musicAssetVariantId,
            variant:
              typeof category === "string" ||
              category.musicAssetVariantId === undefined
                ? undefined
                : musicAssetVariants?.find(
                    (assetVariant) =>
                      assetVariant.id === category.musicAssetVariantId
                  ),
            value: `music-video-${categoryName}-${
              typeof category === "string"
                ? "default"
                : (category.musicAssetVariantId ?? "default")
            }-${index}`,
          };
        })
        .filter(({ categoryName }) =>
          ["original", "mv_2d"].includes(categoryName)
        ),
    [music, musicAssetVariants]
  );

  const videoChoiceCounts = useMemo(
    () =>
      videoChoices.reduce<Record<string, number>>((counts, choice) => {
        counts[choice.categoryName] = (counts[choice.categoryName] ?? 0) + 1;
        return counts;
      }, {}),
    [videoChoices]
  );

  useEffect(() => {
    if (music) {
      document.title = t("title:musicDetail", {
        title: getTranslated(`music_titles:${musicId}`, music.title),
      });
    }
  }, [music, musicId, contentTransMode, getTranslated, t]);

  useEffect(() => {
    if (musics && musics.length) {
      setMusic(musics.find((elem) => elem.id === Number(musicId)));
    }
  }, [musics, musicId]);

  useEffect(() => {
    if (musicVocals && musicVocals.length) {
      setMusicVocal(
        musicVocals.filter((elem) => elem.musicId === Number(musicId))
      );
    }
  }, [musicVocals, musicId]);

  useEffect(() => {
    if (musicVocal.length) {
      setMusicVocalTypes(musicVocal.map((elem) => elem.musicVocalType));
    }
  }, [musicVocal]);

  useEffect(() => {
    if (danceMembers && danceMembers.length) {
      setMusicDanceMember(
        danceMembers.find((elem) => elem.musicId === Number(musicId))
      );
    }
  }, [danceMembers, musicId]);

  useEffect(() => {
    if (music && musicDiffis) {
      setDifficulties(
        musicDiffis.filter((elem) => elem.musicId === Number(musicId))
      );
    }
  }, [music, musicDiffis, musicId]);

  useEffect(() => {
    if (difficulties && difficulties.length) {
      setDiffiInfoTabVal(String(difficulties.length - 1));
    }
  }, [difficulties]);

  useEffect(() => {
    if (musicOriginals) {
      setMusicOriginal(
        musicOriginals.find((elem) => elem.musicId === Number(musicId))
      );
    }
  }, [musicOriginals, musicId]);

  useEffect(() => {
    if (music) {
      setIsExclusiveSong(isExclusiveMusic(music.id, region));
    }
  }, [music, region]);

  useEffect(() => {
    if (music && musicVocal && musicVocal[selectedPreviewVocalType]) {
      if (isExclusiveSong) {
        // handle server exclusive music
        void getRemoteAssetURL(
          `music/long/${musicVocal[selectedPreviewVocalType].assetbundleName}/${musicVocal[selectedPreviewVocalType].assetbundleName}.${format}`,
          setLongMusicPlaybackURL,
          "minio",
          region
        );
        void getRemoteAssetURL(
          `music/short/${musicVocal[selectedPreviewVocalType].assetbundleName}/${musicVocal[selectedPreviewVocalType].assetbundleName}_short.${format}`,
          setShortMusicPlaybackURL,
          "minio",
          region
        );
      } else {
        void getRemoteAssetURL(
          `music/long/${musicVocal[selectedPreviewVocalType].assetbundleName}/${musicVocal[selectedPreviewVocalType].assetbundleName}.${format}`,
          setLongMusicPlaybackURL,
          "minio"
        );
        void getRemoteAssetURL(
          `music/short/${musicVocal[selectedPreviewVocalType].assetbundleName}/${musicVocal[selectedPreviewVocalType].assetbundleName}_short.${format}`,
          setShortMusicPlaybackURL,
          "minio"
        );
      }
    }
  }, [
    format,
    isExclusiveSong,
    music,
    musicVocal,
    region,
    selectedPreviewVocalType,
  ]);

  useEffect(() => {
    if (music) {
      const job = async () => {
        const musicStrapi = await getMusic(music.id);
        if (musicStrapi) {
          setMusicCommentId(musicStrapi.id);
        }
      };

      job().catch((error: unknown) => {
        console.error("Failed to load music comment id:", error);
      });
    }
  }, [getMusic, music]);

  useEffect(() => {
    const selectedChoice = videoChoices.find(
      (choice) => choice.value === vocalPreviewVal
    );
    if (!selectedChoice?.musicAssetVariantId || !selectedChoice.variant) return;

    const vocalIndex = musicVocal.findIndex(
      (vocal) => vocal.id === selectedChoice.variant?.musicVocalId
    );
    if (vocalIndex >= 0 && vocalIndex !== selectedPreviewVocalType) {
      setSelectedPreviewVocalType(vocalIndex);
    }
  }, [musicVocal, selectedPreviewVocalType, videoChoices, vocalPreviewVal]);

  useEffect(() => {
    if (
      music &&
      musicVocal &&
      musicVocal[selectedPreviewVocalType] &&
      (videoChoices.some((choice) => choice.value === vocalPreviewVal) ||
        vocalPreviewVal === "original" ||
        vocalPreviewVal === "mv_2d")
    ) {
      const selectedChoice = videoChoices.find(
        (choice) => choice.value === vocalPreviewVal
      );
      const categoryName = selectedChoice?.categoryName ?? vocalPreviewVal;

      // Wait for the variant record rather than accidentally playing the
      // default music-id directory while the cache is still loading.
      if (selectedChoice?.musicAssetVariantId && !selectedChoice.variant) {
        setMusicVideoURL("");
        return;
      }

      const videoDirectory =
        categoryName === "original" ? "original_mv" : "sekai_mv";
      setMusicVideoURL(
        `live/2dmode/${videoDirectory}/${
          selectedChoice?.variant?.assetbundleName ??
          String(music.id).padStart(4, "0")
        }/`
      );
    }
  }, [
    music,
    musicVocal,
    region,
    selectedPreviewVocalType,
    videoChoices,
    vocalPreviewVal,
  ]);

  const getVocalCharaIcons: (index: number) => React.JSX.Element = useCallback(
    (index: number) => {
      return (
        <Grid
          container
          columnSpacing={1}
          sx={{
            alignItems: "center",
          }}
        >
          {musicVocal[index].characters.map((chara) =>
            chara.characterType === "game_character" ? (
              <Grid key={`chara-${chara.characterId}`}>
                <img
                  key={chara.characterId}
                  height="42"
                  src={charaIcons[`CharaIcon${chara.characterId}`]}
                  alt={`character ${chara.characterId}`}
                ></img>
              </Grid>
            ) : (
              <Grid key={`outchara-${chara.characterId}`}>
                <Typography>
                  {outCharas && outCharas.length
                    ? outCharas.find((elem) => elem.id === chara.characterId)!
                        .name
                    : `Outside Character ${chara.characterId}`}
                </Typography>
              </Grid>
            )
          )}
        </Grid>
      );
    },
    [musicVocal, outCharas]
  );

  const [musicJacket, setMusicJacket] = useState<string>("");

  useEffect(() => {
    if (music) {
      const jacketAsset = getMusicJacketAsset(
        music.id,
        music.assetbundleName,
        musicVocalTypes[selectedPreviewVocalType],
        region
      );
      void getRemoteAssetURL(
        jacketAsset.path,
        setMusicJacket,
        "minio",
        jacketAsset.region
      );
    }
  }, [music, musicVocalTypes, region, selectedPreviewVocalType]);

  const getCharaIcon: (
    characterId: number,
    height?: number
  ) => React.JSX.Element = useCallback((characterId, height = 42) => {
    if (!characterId) return <span></span>;
    return (
      <Grid key={`chara-${characterId}`}>
        <img
          key={characterId}
          height={height}
          src={charaIcons[`CharaIcon${characterId}`]}
          alt={`character ${characterId}`}
        ></img>
      </Grid>
    );
  }, []);

  const onPlay = useCallback(() => {
    if ("mediaSession" in window.navigator) {
      window.navigator.mediaSession!.metadata = new MediaMetadata({
        album: musicVocal[selectedPreviewVocalType].caption,
        artist: music?.composer,
        artwork: [
          {
            sizes: "740x740",
            src: musicJacket,
            type: "image/webp",
          },
        ],
        title: music?.title,
      });
    }
  }, [music, musicVocal, musicJacket, selectedPreviewVocalType]);

  const getActalPlaybackTime = useCallback(
    (howl: Howl) => {
      if (!music || !!actualPlaybackTime) return;
      const durationMsec = (howl.duration() - music.fillerSec) * 1000;
      // if (trimmedLongMusicPlaybackURL && trimSilence)
      //   durationMsec = howl.duration() * 1000;
      // else durationMsec = (howl.duration() - music.fillerSec) * 1000;
      setActualPlaybackTime(
        `${humanizeDurationShort(durationMsec, {
          delimiter: " ",
          maxDecimalPoints: 1,
          spacer: "",
          units: ["s"],
        })} (${humanizeDurationShort(durationMsec, {
          delimiter: " ",
          maxDecimalPoints: 1,
          spacer: "",
          units: ["m", "s"],
        })})`
      );
    },
    [actualPlaybackTime, humanizeDurationShort, music]
  );

  const onSave = useCallback(
    async (src: string) => {
      if (!music) return;
      const vocals = musicVocal[selectedPreviewVocalType].characters.map(
        (chara) =>
          chara.characterType === "game_character"
            ? (getOriginalCharaName(chara.characterId) ?? "")
            : outCharas && outCharas.length
              ? outCharas.find((elem) => elem.id === chara.characterId)!.name
              : String(chara.characterId)
      );
      const coverImage = await (
        await fetch(musicJacket.replace(".webp", ".png"))
      ).arrayBuffer();
      const fn = `${music.title}-${
        vocalPreviewVal === "1" ? "full" : "preview"
      }-${vocals.join("+")}.${format}`;

      if (trimSilence && format === "mp3" && vocalPreviewVal === "1") {
        const buf = await (await fetch(src)).arrayBuffer();
        const trimmed = trimMP3(buf, music.fillerSec);
        if (trimmed)
          await saveFile(
            await addID3Tags(trimmed, music, vocals, coverImage),
            fn
          );
      } else if (format === "mp3") {
        const buf = await (await fetch(src)).arrayBuffer();
        await saveFile(await addID3Tags(buf, music, vocals, coverImage), fn);
      } else if (format === "flac") {
        try {
          const buf = await (await fetch(src)).arrayBuffer();
          const body =
            trimSilence && vocalPreviewVal === "1"
              ? (trimFlac(buf, music.fillerSec) ?? buf)
              : buf;
          await saveFile(
            await addFlacTags(body, music, vocals, coverImage),
            fn
          );
        } catch (err) {
          console.warn(err);
          await saveFile(src, fn);
        }
      } else {
        await saveFile(src, fn);
      }
    },
    [
      format,
      getOriginalCharaName,
      music,
      musicJacket,
      musicVocal,
      outCharas,
      selectedPreviewVocalType,
      trimSilence,
      vocalPreviewVal,
    ]
  );

  const VocalTypeSelector: React.FC<{
    vocalType: number;
    onSelect: (value: number) => void;
  }> = useCallback(
    ({ vocalType, onSelect }) => {
      return (
        <Grid
          container
          size={12}
          sx={{
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Grid size={{ xs: 12, md: 2 }}>
            <TypographyCaption>{t("music:vocal")}</TypographyCaption>
          </Grid>
          <Grid container spacing={1} size={{ xs: 12, md: 9 }}>
            <FormControl disabled={vocalDisabled}>
              <RadioGroup
                row
                aria-label="vocal type"
                name="vocal-type"
                value={vocalType}
                onChange={(e, v) => onSelect(Number(v))}
              >
                {musicVocalTypes.map((elem, idx) => (
                  <FormControlLabel
                    key={`vocal-type-${idx}`}
                    value={idx}
                    control={<Radio color="primary"></Radio>}
                    label={getVocalCharaIcons(idx)}
                    labelPlacement="end"
                    disableTypography
                  />
                ))}
              </RadioGroup>
            </FormControl>
          </Grid>
        </Grid>
      );
    },
    [t, vocalDisabled, musicVocalTypes, getVocalCharaIcons]
  );

  return music && musicVocals && musicVocals.length ? (
    <Fragment>
      <TypographyHeader>
        {getTranslated(`music_titles:${musicId}`, music.title)}
      </TypographyHeader>
      <ContainerContent maxWidth="md">
        {(videoChoices.some((choice) => choice.value === vocalPreviewVal) ||
          vocalPreviewVal === "original" ||
          vocalPreviewVal === "mv_2d") &&
        musicVocalTypes.length &&
        musicVocal.length &&
        musicVideoURL &&
        longMusicPlaybackURL ? (
          <MusicVideoPlayer
            audioPath={longMusicPlaybackURL}
            videoPath={musicVideoURL}
            onPlay={() => setVocalDisabled(true)}
            onPause={() => setVocalDisabled(false)}
            onEnded={() => setVocalDisabled(false)}
            region={region}
          />
        ) : ["original_video"].includes(vocalPreviewVal) &&
          musicOriginal?.videoLink ? (
          <EmbedVideoPlayer videoUrl={musicOriginal.videoLink} />
        ) : (
          <Grid
            container
            sx={{
              justifyContent: "center",
            }}
          >
            <Grid size={{ xs: 12, sm: 6 }}>
              <ClickableArea
                onClick={() => {
                  setActiveIdx(0);
                  setVisible(true);
                }}
              >
                <Box
                  component={Image}
                  src={musicJacket}
                  bgColor=""
                  sx={{ cursor: "pointer" }}
                />
              </ClickableArea>
            </Grid>
          </Grid>
        )}
        <PaperContainer>
          <ColumnGrid container spacing={1}>
            <Grid
              container
              size={12}
              sx={{
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Grid size={{ xs: 12, md: 2 }}>
                <TypographyCaption>{t("common:type")}</TypographyCaption>
              </Grid>
              <Grid container spacing={1} size={{ xs: 12, md: 9 }}>
                <RadioGroup
                  row
                  aria-label="vocal preview"
                  name="vocal-preview"
                  value={vocalPreviewVal}
                  onChange={(e, v) => {
                    setVocalPreviewVal(v);
                    setVocalDisabled(false);
                    const selectedChoice = videoChoices.find(
                      (choice) => choice.value === v
                    );
                    const vocalIndex = musicVocal.findIndex(
                      (vocal) =>
                        vocal.id === selectedChoice?.variant?.musicVocalId
                    );
                    if (vocalIndex >= 0)
                      setSelectedPreviewVocalType(vocalIndex);
                  }}
                >
                  <FormControlLabel
                    value="0"
                    control={<Radio color="primary"></Radio>}
                    label={t("music:vocalTab.title[0]") as string}
                    labelPlacement="end"
                  />
                  <FormControlLabel
                    value="1"
                    control={<Radio color="primary"></Radio>}
                    label={t("music:vocalTab.title[1]") as string}
                    labelPlacement="end"
                  />
                  {videoChoices.map((choice) => {
                    const categoryLabel = t(
                      `music:categoryType.${choice.categoryName}`
                    ) as string;
                    const matchingVocal = choice.variant
                      ? musicVocal.find(
                          (vocal) => vocal.id === choice.variant?.musicVocalId
                        )
                      : undefined;
                    let label = categoryLabel;
                    if (
                      videoChoiceCounts[choice.categoryName] > 1 &&
                      choice.musicAssetVariantId
                    ) {
                      let variantLabel = `#${choice.musicAssetVariantId}`;
                      const assetbundleName = choice.variant?.assetbundleName;
                      if (
                        assetbundleName !== undefined &&
                        assetbundleName !== null
                      ) {
                        variantLabel = assetbundleName;
                      }
                      if (matchingVocal) {
                        variantLabel = getTranslated(
                          `music_vocal:${matchingVocal.musicVocalType}`,
                          matchingVocal.caption
                        );
                      }
                      label = `${categoryLabel} (${variantLabel})`;
                    }

                    return (
                      <FormControlLabel
                        value={choice.value}
                        control={<Radio color="primary"></Radio>}
                        label={label}
                        labelPlacement="end"
                        key={choice.value}
                      />
                    );
                  })}
                  {!!musicOriginal && (
                    <FormControlLabel
                      value="original_video"
                      control={<Radio color="primary"></Radio>}
                      label={t("music:vocalTab.original_video") as string}
                      labelPlacement="end"
                    />
                  )}
                </RadioGroup>
              </Grid>
            </Grid>
            <VocalTypeSelector
              vocalType={selectedPreviewVocalType}
              onSelect={(v) => {
                setSelectedPreviewVocalType(v);
                // setTrimOptions(undefined);
              }}
            />
            <Grid
              container
              size={12}
              sx={{
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Grid size={{ xs: 12, md: 2 }}>
                <TypographyCaption>
                  {t("music:fileFormat.caption")}
                </TypographyCaption>
              </Grid>
              <Grid container spacing={1} size={{ xs: 12, md: 9 }}>
                <RadioGroup
                  row
                  aria-label="music file format"
                  name="file-format"
                  value={format}
                  onChange={(e, v) => {
                    setFormat(v as "mp3");
                  }}
                >
                  <FormControlLabel
                    value="mp3"
                    control={<Radio color="primary"></Radio>}
                    label={t("music:fileFormat.mp3") as string}
                    labelPlacement="end"
                  />
                  <FormControlLabel
                    value="flac"
                    control={<Radio color="primary"></Radio>}
                    label={t("music:fileFormat.flac") as string}
                    labelPlacement="end"
                  />
                  <FormControlLabel
                    value="wav"
                    control={<Radio color="primary"></Radio>}
                    label="WAV"
                    labelPlacement="end"
                  />
                </RadioGroup>
              </Grid>
            </Grid>
            {vocalPreviewVal === "1" ? (
              <Grid
                container
                size={12}
                sx={{
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <Grid size={{ xs: 12, md: 2 }}>
                  <TypographyCaption>
                    {t("music:skipBeginningSilence")}
                  </TypographyCaption>
                </Grid>
                <Grid container spacing={1} size={{ xs: 12, md: 9 }}>
                  <Switch
                    checked={trimSilence}
                    onChange={() => setTrimSilence((v) => !v)}
                    // disabled={trimFailed || trimLoading}
                  />
                </Grid>
              </Grid>
            ) : null}
          </ColumnGrid>
        </PaperContainer>
        {vocalPreviewVal === "0" &&
          musicVocalTypes.length &&
          musicVocal.length &&
          shortMusicPlaybackURL && (
            <AudioPlayer
              src={shortMusicPlaybackURL}
              onPlay={onPlay}
              onSave={onSave}
            />
          )}
        {vocalPreviewVal === "1" &&
          musicVocalTypes.length &&
          musicVocal.length &&
          longMusicPlaybackURL && (
            <AudioPlayer
              src={longMusicPlaybackURL}
              onPlay={onPlay}
              onLoad={getActalPlaybackTime}
              onSave={onSave}
              offset={trimSilence ? music.fillerSec : 0}
            />
          )}
        <ColumnGridOut container>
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
              {t("common:id")}
            </Typography>
            <Typography>{music.id}</Typography>
          </Grid>
          <Divider style={{ margin: "1% 0" }} />
          <Grid
            container
            direction="row"
            wrap="nowrap"
            sx={{
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <Grid>
              <Typography variant="subtitle1" style={{ fontWeight: 600 }}>
                {t("common:title")}
              </Typography>
            </Grid>
            <Grid>
              <ContentTrans
                contentKey={`music_titles:${musicId}`}
                original={music.title}
                originalProps={{ align: "right" }}
                translatedProps={{ align: "right" }}
              />
            </Grid>
          </Grid>
          <Divider style={{ margin: "1% 0" }} />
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
              {t("music:tag", {
                count:
                  musicTags &&
                  musicTags.filter((elem) => elem.musicId === music.id).length,
              })}
            </Typography>
            <Grid>
              {musicTags &&
                musicTags
                  .filter((elem) => elem.musicId === music.id)
                  .map((elem) => (
                    <Typography
                      align="right"
                      key={`music-tag-${elem.musicTag}`}
                    >
                      {musicTagToName[elem.musicTag as "all"] || elem.musicTag}
                    </Typography>
                  ))}
            </Grid>
          </Grid>
          <Divider style={{ margin: "1% 0" }} />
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
              {t("music:category", {
                count: (music.categories ?? []).length,
              })}
            </Typography>
            <Grid>
              {(music.categories ?? []).map((elem) => {
                const cat =
                  typeof elem === "string" ? elem : elem.musicCategoryName;
                return (
                  <Typography align="right" key={`music-cat-${cat}`}>
                    {t(`music:categoryType.${cat}`)}
                  </Typography>
                );
              })}
            </Grid>
          </Grid>
          <Divider style={{ margin: "1% 0" }} />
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
              {t("music:actualPlaybackTime")}
            </Typography>
            <Typography>{actualPlaybackTime}</Typography>
          </Grid>
          <Divider style={{ margin: "1% 0" }} />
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
              {t("music:arranger")}
            </Typography>
            <Typography>{music.arranger}</Typography>
          </Grid>
          <Divider style={{ margin: "1% 0" }} />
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
              {t("music:composer")}
            </Typography>
            <Typography>{music.composer}</Typography>
          </Grid>
          <Divider style={{ margin: "1% 0" }} />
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
              {t("music:lyricist")}
            </Typography>
            <Typography>{music.lyricist}</Typography>
          </Grid>
          {musicDanceMember && (
            <Fragment>
              <Divider style={{ margin: "1% 0" }} />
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
                  {t("music:danceMember", {
                    count: Object.keys(musicDanceMember).filter((key) =>
                      key.startsWith("characterId")
                    ).length,
                  })}
                </Typography>
                <Grid>
                  <Grid container spacing={1}>
                    {Object.keys(musicDanceMember)
                      .filter((key) => key.startsWith("characterId"))
                      .map((key) =>
                        getCharaIcon(
                          musicDanceMember[
                            key as
                              | "characterId1"
                              | "characterId2"
                              | "characterId3"
                              | "characterId4"
                              | "characterId5"
                          ]!
                        )
                      )}
                  </Grid>
                </Grid>
              </Grid>
            </Fragment>
          )}
          <Divider style={{ margin: "1% 0" }} />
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
              {t("common:startAt")}
            </Typography>
            <Typography>
              {new Date(music.publishedAt).toLocaleString()}
            </Typography>
          </Grid>
          <Divider style={{ margin: "1% 0" }} />
          {!!musicOriginal && (
            <Fragment>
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
                  {t("music:vocalTab.original_video")}
                </Typography>
                <Typography>
                  <IconButton
                    component="a"
                    href={musicOriginal.videoLink}
                    target="_blank"
                    size="small"
                    color="inherit"
                  >
                    <OpenInNew />
                  </IconButton>
                </Typography>
              </Grid>
              <Divider style={{ margin: "1% 0" }} />
            </Fragment>
          )}
        </ColumnGridOut>
      </ContainerContent>
      <TypographyHeader>
        {t("music:vocal", { count: musicVocal.length })}
      </TypographyHeader>
      <ContainerContent maxWidth="md">
        <PaperContainer>
          <ColumnGrid container spacing={1}>
            <VocalTypeSelector
              vocalType={selectedVocalType}
              onSelect={(v) => setSelectedVocalType(v)}
            />
          </ColumnGrid>
        </PaperContainer>
        {musicVocal.length && musicVocal[selectedVocalType] ? (
          <ColumnGridOut container>
            <Grid
              container
              direction="row"
              sx={{
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Typography variant="subtitle1" style={{ fontWeight: 600 }}>
                {t("common:character", {
                  count: musicVocal[selectedVocalType].characters.length,
                })}
              </Typography>
              {/* <Grid item>{getVocalCharaIcons(selectedVocalType)}</Grid> */}
              <Grid>
                <ColumnGrid container>
                  {musicVocal[selectedVocalType].characters.map((chara) =>
                    chara.characterType === "game_character" ? (
                      <Grid key={`chara-${chara.characterId}`}>
                        <Typography align="right">
                          {getCharaName(chara.characterId)}
                        </Typography>
                      </Grid>
                    ) : (
                      <Grid key={`outchara-${chara.characterId}`}>
                        <Typography align="right">
                          {outCharas && outCharas.length
                            ? outCharas.find(
                                (elem) => elem.id === chara.characterId
                              )!.name
                            : `Outside Character ${chara.characterId}`}
                        </Typography>
                      </Grid>
                    )
                  )}
                </ColumnGrid>
              </Grid>
            </Grid>
            <Divider style={{ margin: "1% 0" }} />
            <Grid>
              <Grid
                container
                direction="row"
                sx={{
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Grid>
                  <Typography variant="subtitle1" style={{ fontWeight: 600 }}>
                    {t("common:releaseCondition")}
                  </Typography>
                </Grid>
                <Grid>
                  <ReleaseCondTrans
                    releaseCondId={
                      selectedVocalType === 0
                        ? music.releaseConditionId
                        : musicVocal[selectedVocalType].releaseConditionId
                    }
                    originalProps={{ align: "right" }}
                    translatedProps={{ align: "right" }}
                  />
                </Grid>
              </Grid>
            </Grid>
            <Divider style={{ margin: "1% 0" }} />
            <Grid>
              <Grid
                container
                direction="row"
                sx={{
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Grid>
                  <Typography variant="subtitle1" style={{ fontWeight: 600 }}>
                    {t("music:vocalType")}
                  </Typography>
                </Grid>
                <Grid>
                  <ContentTrans
                    contentKey={`music_vocal:${musicVocal[selectedVocalType].musicVocalType}`}
                    original={musicVocal[selectedVocalType].caption}
                    originalProps={{ align: "right" }}
                    translatedProps={{ align: "right" }}
                  />
                </Grid>
              </Grid>
            </Grid>
            <Divider style={{ margin: "1% 0" }} />
          </ColumnGridOut>
        ) : null}
      </ContainerContent>
      <AdSenseBlock place="detail" />
      <TypographyHeader>{t("music:achievement")}</TypographyHeader>
      {musicAchievements && !!musicAchievements.length && (
        <ContainerContent maxWidth="md">
          <ColumnGrid container>
            <Grid
              container
              sx={{
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Grid size={2}>
                <Typography variant="subtitle1" style={{ fontWeight: 600 }}>
                  {t("music:scoreRankAchievement.title")}
                </Typography>
              </Grid>
              <Grid container spacing={1} size={9}>
                <ColumnGrid container size={{ xs: 6, md: 3 }}>
                  <Grid>
                    <Typography align="center">
                      {t("music:scoreRankAchievement.rankC")}
                    </Typography>
                  </Grid>
                  <Grid>
                    <ResourceBox
                      resourceBoxId={musicAchievements[0].resourceBoxId}
                      resourceBoxPurpose="music_achievement"
                      justifyContent="center"
                    />
                  </Grid>
                </ColumnGrid>
                <ColumnGrid container size={{ xs: 6, md: 3 }}>
                  <Grid>
                    <Typography align="center">
                      {t("music:scoreRankAchievement.rankB")}
                    </Typography>
                  </Grid>
                  <Grid>
                    <ResourceBox
                      resourceBoxId={musicAchievements[1].resourceBoxId}
                      resourceBoxPurpose="music_achievement"
                      justifyContent="center"
                    />
                  </Grid>
                </ColumnGrid>
                <ColumnGrid container size={{ xs: 6, md: 3 }}>
                  <Grid>
                    <Typography align="center">
                      {t("music:scoreRankAchievement.rankA")}
                    </Typography>
                  </Grid>
                  <Grid>
                    <ResourceBox
                      resourceBoxId={musicAchievements[2].resourceBoxId}
                      resourceBoxPurpose="music_achievement"
                      justifyContent="center"
                    />
                  </Grid>
                </ColumnGrid>
                <ColumnGrid container size={{ xs: 6, md: 3 }}>
                  <Grid>
                    <Typography align="center">
                      {t("music:scoreRankAchievement.rankS")}
                    </Typography>
                  </Grid>
                  <Grid>
                    <ResourceBox
                      resourceBoxId={musicAchievements[3].resourceBoxId}
                      resourceBoxPurpose="music_achievement"
                      justifyContent="center"
                    />
                  </Grid>
                </ColumnGrid>
              </Grid>
            </Grid>
            <Divider style={{ margin: "1% 0" }} />
          </ColumnGrid>
        </ContainerContent>
      )}
      <TypographyHeader>
        {t("music:difficulty", {
          count: difficulties.length,
        })}
      </TypographyHeader>
      {difficulties.length && musicAchievements && (
        <ContainerContent maxWidth="md">
          <Alert severity="info">
            <Trans i18nKey="music:chartCredit" />
          </Alert>
          <TabContext value={diffiInfoTabVal}>
            <PaperContainer>
              <Tabs
                value={diffiInfoTabVal}
                onChange={(e, v) => {
                  setDiffiInfoTabVal(v);
                }}
                variant="scrollable"
                scrollButtons
              >
                {difficulties.map((elem, idx) => (
                  <Tab
                    key={`diffi-info-tab-${idx}`}
                    label={elem.musicDifficulty}
                    value={String(idx)}
                  ></Tab>
                ))}
              </Tabs>
            </PaperContainer>
            {difficulties.map((elem, idx) => (
              <TabPanel
                value={String(idx)}
                key={`diffi-info-tab-panel-${idx}`}
                style={{ paddingLeft: 0, paddingRight: 0 }}
              >
                <ColumnGrid container>
                  <Grid
                    container
                    direction="row"
                    sx={{
                      justifyContent: "space-between",
                    }}
                  >
                    <Typography variant="subtitle1" style={{ fontWeight: 600 }}>
                      {t("common:level")}
                    </Typography>
                    <Grid>{formatPlayLevel(elem.playLevel, elem.isPlus)}</Grid>
                  </Grid>
                  <Divider style={{ margin: "1% 0" }} />
                  <Grid
                    container
                    direction="row"
                    sx={{
                      justifyContent: "space-between",
                    }}
                  >
                    <Typography variant="subtitle1" style={{ fontWeight: 600 }}>
                      {t("music:noteCount")}
                    </Typography>
                    <Grid>{elem.noteCount || elem.totalNoteCount}</Grid>
                  </Grid>
                  <Divider style={{ margin: "1% 0" }} />
                  <Grid>
                    <Grid
                      container
                      direction="row"
                      sx={{
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Grid>
                        <Typography
                          variant="subtitle1"
                          style={{ fontWeight: 600 }}
                        >
                          {t("common:releaseCondition")}
                        </Typography>
                      </Grid>
                      <Grid>
                        <ReleaseCondTrans
                          releaseCondId={elem.releaseConditionId}
                          originalProps={{ align: "right" }}
                          translatedProps={{ align: "right" }}
                        />
                      </Grid>
                    </Grid>
                  </Grid>
                  <Divider style={{ margin: "1% 0" }} />
                  <Grid>
                    <Grid
                      container
                      direction="row"
                      sx={{
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Grid size={2}>
                        <Typography
                          variant="subtitle1"
                          style={{ fontWeight: 600 }}
                        >
                          {t("music:comboRewards")}
                        </Typography>
                      </Grid>
                      <Grid container spacing={1} size={9}>
                        {musicAchievements
                          .filter(
                            (ma) =>
                              ma.musicDifficultyType === elem.musicDifficulty
                          )
                          .map((achieve) => (
                            <ColumnGrid
                              key={achieve.id}
                              container
                              size={{ xs: 6, md: 3 }}
                            >
                              <Grid>
                                <Typography align="center">
                                  {Math.floor(
                                    (elem.noteCount || elem.totalNoteCount)! *
                                      Number(achieve.musicAchievementTypeValue)
                                  )}
                                </Typography>
                              </Grid>
                              <Grid>
                                <ResourceBox
                                  resourceBoxId={achieve.resourceBoxId}
                                  resourceBoxPurpose="music_achievement"
                                  justifyContent="center"
                                />
                              </Grid>
                            </ColumnGrid>
                          ))}
                      </Grid>
                    </Grid>
                  </Grid>
                  <Divider style={{ margin: "1% 0" }} />
                  <Grid>
                    <Grid
                      container
                      direction="row"
                      sx={{
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <Grid>
                        <Typography
                          variant="subtitle1"
                          style={{ fontWeight: 600 }}
                        >
                          {t("music:chartImage")}
                        </Typography>
                      </Grid>
                      <Grid>
                        <Grid
                          container
                          spacing={2}
                          sx={{
                            alignItems: "center",
                          }}
                        >
                          <Grid>
                            <Link
                              href={`${
                                assetUrl.minio.musicChart
                              }/${region !== "jp" && isExclusiveSong ? region : "jp"}/${musicId.padStart(4, "0")}/${
                                elem.musicDifficulty
                              }.svg`}
                              target="_blank"
                              underline="hover"
                            >
                              <Grid
                                container
                                sx={{
                                  justifyContent: "flex-end",
                                }}
                              >
                                <Grid>
                                  <Typography>SVG</Typography>
                                </Grid>
                                <Grid>
                                  <OpenInNew />
                                </Grid>
                              </Grid>
                            </Link>
                          </Grid>
                          <Grid>
                            <Link
                              href={`${
                                assetUrl.minio.musicChart
                              }/${region !== "jp" && isExclusiveSong ? (region === "tw" ? "tc" : region) : "jp"}/${musicId.padStart(4, "0")}/${
                                elem.musicDifficulty
                              }.png`}
                              target="_blank"
                              underline="hover"
                            >
                              <Grid
                                container
                                sx={{
                                  justifyContent: "flex-end",
                                }}
                              >
                                <Grid>
                                  <Typography>PNG</Typography>
                                </Grid>
                                <Grid>
                                  <OpenInNew />
                                </Grid>
                              </Grid>
                            </Link>
                          </Grid>
                        </Grid>
                      </Grid>
                    </Grid>
                  </Grid>
                  <Divider style={{ margin: "1% 0" }} />
                </ColumnGrid>
              </TabPanel>
            ))}
          </TabContext>
        </ContainerContent>
      )}
      {!!musicCommentId && (
        <Fragment>
          <TypographyHeader>
            {t("common:comment")} <CommentTextMultiple />
          </TypographyHeader>
          <ContainerContent maxWidth="md">
            <Comment contentType="musics" contentId={musicCommentId} />
          </ContainerContent>
        </Fragment>
      )}
      <Viewer
        visible={visible}
        onClose={() => setVisible(false)}
        images={[
          {
            alt: "music jacket",
            downloadUrl: musicJacket.replace(".webp", ".png"),
            src: musicJacket,
          },
        ]}
        zIndex={2000}
        activeIndex={activeIdx}
        downloadable
        downloadInNewWindow
        onMaskClick={() => setVisible(false)}
        onChange={(_, idx) => setActiveIdx(idx)}
        zoomSpeed={0.25}
      />
    </Fragment>
  ) : (
    <div>
      Loading... If you saw this for a while, music {musicId} does not exist.
    </div>
  );
});

export default MusicDetail;
