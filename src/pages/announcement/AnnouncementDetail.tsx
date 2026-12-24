import { Avatar, Chip, Divider, Grid, Typography } from "@mui/material";
import React, {
  Fragment,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { useParams } from "react-router";
import { createMarkdownParser } from "../../utils/markdown";
import MdEditor from "react-markdown-editor-lite";
import "react-markdown-editor-lite/lib/index.css";
import { AnnouncementModel, UserMetadatumModel } from "../../strapi-model";
import { useStrapi } from "../../utils/apiClient";
import Comment from "../comment/Comment";
import CommentTextMultiple from "~icons/mdi/comment-text-multiple";
import { useQuery } from "../../utils";
import { useRootStore } from "../../stores/root";
import { observer } from "mobx-react-lite";
import AdSenseBlock from "../../components/blocks/AdSenseBlock";
import TypographyHeader from "../../components/styled/TypographyHeader";
import ContainerContent from "../../components/styled/ContainerContent";

const AnnouncementDetail: React.FC<unknown> = observer(() => {
  const { id } = useParams() as { id: string };
  const query = useQuery();
  const {
    user: { metadata },
  } = useRootStore();
  const { getAnnouncementById, getTranslationBySlug } = useStrapi();
  const { t } = useTranslation();

  const mdParser = useMemo(
    () => createMarkdownParser({ collapsible: true }),
    []
  );

  const [announcement, setAnnouncement] = useState<AnnouncementModel>();
  const [contributors, setContributors] = useState<UserMetadatumModel[]>([]);

  useLayoutEffect(() => {
    document.title = t("title:announcementDetail", {
      name: announcement?.title,
    });
  }, [announcement, t]);

  useEffect(() => {
    getAnnouncementById(
      id,
      query.get("preview")
        ? {
            _publicationState: "preview",
          }
        : {}
    )
      .then(setAnnouncement)
      .catch((error: unknown) => {
        console.error("Failed to load announcement:", error);
      });
    getTranslationBySlug(`announcement:${id}`, "target")
      .then(
        (data) =>
          data[0] &&
          setContributors(
            data[0].users.filter(
              (meta) => meta.id !== (metadata || { id: 0 }).id
            )
          )
      )
      .catch((error: unknown) => {
        console.error("Failed to load announcement contributors:", error);
      });
  }, [getAnnouncementById, getTranslationBySlug, id, query, metadata]);

  return !!announcement ? (
    <Fragment>
      <TypographyHeader>{announcement.title}</TypographyHeader>
      <Grid
        container
        spacing={1}
        sx={{
          alignItems: "center",
        }}
      >
        <Grid>
          <Typography variant="subtitle2" color="textSecondary">
            {t("announcement:category")}:{" "}
            {t(`announcement:categoryName.${announcement.category}`)}
          </Typography>
        </Grid>
        {/* <Grid item>
          <Chip
            label={announcement.user.nickname}
            avatar={
              <Avatar
                src={
                  announcement.user.avatar ? announcement.user.avatar.url : ""
                }
              />
            }
          />
        </Grid> */}
        <Grid>
          <Typography variant="subtitle2" color="textSecondary">
            {t("announcement:published_at")}:{" "}
            {new Date(announcement.created_at).toLocaleString()}
          </Typography>
        </Grid>
      </Grid>
      <Divider style={{ margin: "1% 0" }} />
      <ContainerContent>
        {!!contributors.length && (
          <Grid
            container
            spacing={1}
            sx={{
              alignItems: "center",
            }}
          >
            <Grid>
              <Typography color="textSecondary">
                {t("announcement:translators")}
              </Typography>
            </Grid>
            <Grid>
              <Grid container spacing={1}>
                {contributors.map((userMeta) => (
                  <Grid key={userMeta.id}>
                    <Chip
                      label={userMeta.nickname}
                      avatar={
                        <Avatar
                          src={userMeta.avatar ? userMeta.avatar.url : ""}
                        />
                      }
                    />
                  </Grid>
                ))}
              </Grid>
            </Grid>
          </Grid>
        )}
        <br />
        <MdEditor
          value={announcement.content}
          renderHTML={(text) => mdParser.render(text)}
          config={{
            view: { html: true, md: false, menu: false },
            canView: { html: true, md: false, menu: false, hideMenu: false },
          }}
          readOnly
        />
      </ContainerContent>
      {!query.get("preview") && (
        <Fragment>
          <AdSenseBlock place="announcement" />
          <TypographyHeader>
            {t("common:comment")} <CommentTextMultiple />
          </TypographyHeader>
          <ContainerContent maxWidth="md">
            <Comment contentType="announcement" contentId={Number(id)} />
          </ContainerContent>
        </Fragment>
      )}
    </Fragment>
  ) : (
    <TypographyHeader>Loading...</TypographyHeader>
  );
});

export default AnnouncementDetail;
