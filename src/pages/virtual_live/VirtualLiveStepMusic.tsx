import { Grid, Typography } from "@mui/material";
import React, { Fragment, useLayoutEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { IMusicInfo, IMusicVocalInfo, VirtualLiveSetlist } from "../../types.d";
import { getRemoteAssetURL, useCachedData, useMusics } from "../../utils";
import AudioPlayer from "../music/AudioPlayer";
import {
  CharaNameTrans,
  ContentTrans,
} from "../../components/helpers/ContentTrans";
import LinkNoDecoration from "../../components/styled/LinkNoDecoration";

const VirtualLiveStepMusic: React.FC<{
  data: VirtualLiveSetlist;
}> = ({ data }) => {
  const { t } = useTranslation();

  const [musics] = useMusics();
  const [musicVocals] = useCachedData<IMusicVocalInfo>("musicVocals");

  const [music, setMusic] = useState<IMusicInfo>();
  const [musicVocal, setMusicVocal] = useState<IMusicVocalInfo>();
  const [musicVocalURL, setMusicVocalURL] = useState<string>("");

  useLayoutEffect(() => {
    if (musics && musicVocal) {
      // for compatibility with tw, kr server
      setMusic(musics.find((elem) => elem.id === musicVocal.musicId));
    }
  }, [musics, musicVocal]);

  useLayoutEffect(() => {
    if (musicVocals) {
      setMusicVocal(musicVocals.find((elem) => elem.id === data.musicVocalId!));
    }
  }, [data.musicVocalId, musicVocal, musicVocals]);

  useLayoutEffect(() => {
    if (music && musicVocal) {
      void getRemoteAssetURL(
        `music/long/${musicVocal.assetbundleName}/${musicVocal.assetbundleName}.mp3`,
        setMusicVocalURL,
        "minio"
      );
    }
  }, [music, musicVocal]);

  return (
    <Fragment>
      {music && musicVocal && (
        <Fragment>
          <Grid
            container
            spacing={1}
            sx={{
              alignItems: "center",
              justifyContent: "space-around",
            }}
          >
            <Grid>
              <Grid
                container
                spacing={1}
                sx={{
                  alignItems: "center",
                }}
              >
                <Grid>
                  <Typography color="textSecondary">
                    {t("common:title")}
                  </Typography>
                </Grid>
                <Grid>
                  <LinkNoDecoration to={`/music/${music.id}`}>
                    <ContentTrans
                      contentKey={"music_name:" + music.id}
                      original={music.title}
                    />
                  </LinkNoDecoration>
                </Grid>
              </Grid>
            </Grid>
            <Grid>
              <Grid
                container
                spacing={1}
                sx={{
                  alignItems: "center",
                }}
              >
                <Grid>
                  <Typography color="textSecondary">
                    {t("music:vocal", { count: musicVocal.characters.length })}
                  </Typography>
                </Grid>
                {musicVocal.characters.map((chara) => (
                  <Grid key={chara.characterId}>
                    <CharaNameTrans characterId={chara.characterId} />
                  </Grid>
                ))}
              </Grid>
            </Grid>
            <Grid size={12}>
              <AudioPlayer src={musicVocalURL} offset={music.fillerSec} />
            </Grid>
          </Grid>
        </Fragment>
      )}
    </Fragment>
  );
};

export default VirtualLiveStepMusic;
