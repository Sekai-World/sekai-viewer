import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import { createMarkdownParser } from "../../utils/markdown";
import React, { Fragment, useEffect, useMemo, useState } from "react";
import MdEditor, { Plugins } from "react-markdown-editor-lite";
import "react-markdown-editor-lite/lib/index.css";
import { useTranslation } from "react-i18next";
import { CommentAbuseReason, CommentModel } from "../../strapi-model";
import { useStrapi } from "../../utils/apiClient";
import CommentBlock from "./CommentBlock";
import { useAlertSnackbar } from "../../utils";
import { useRootStore } from "../../stores/root";
import { observer } from "mobx-react-lite";

import ColumnGrid from "../../components/styled/ColumnGrid";

const Comment: React.FC<{
  // comments: CommentModel[];
  contentType: string;
  contentId: string | number;
}> = observer(({ contentId, contentType }) => {
  const { t } = useTranslation();
  const {
    jwtToken,
    user: { metadata },
  } = useRootStore();
  const { postComment, postCommentAbuse, getComments } = useStrapi(jwtToken);
  const { showSuccess } = useAlertSnackbar();

  const mdParser = useMemo(() => createMarkdownParser(), []);
  const [comments, setComments] = useState<CommentModel[]>([]);

  useEffect(() => {
    MdEditor.use(Plugins.AutoResize, {
      min: 150,
      max: 300,
    });
    return () => {
      MdEditor.unuse(Plugins.AutoResize);
    };
  }, []);

  useEffect(() => {
    const job = async () =>
      setComments(await getComments(contentType, contentId));

    job().catch((error: unknown) => {
      console.error("Failed to load comments:", error);
    });
  }, [contentId, contentType, getComments]);

  const [isCompose, setIsCompose] = useState(false);
  const [content, setContent] = useState("");
  // const [tmpComments, setTmpComments] = useState<CommentModel[]>(comments);
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [reportContent, setReportContent] = useState("");
  const [reportId, setReportId] = useState(0);
  const [reportReason, setReportReason] = useState<CommentAbuseReason>("OTHER");

  return (
    <Grid container spacing={1}>
      {metadata && (
        <Grid size={12}>
          {isCompose ? (
            <ColumnGrid container spacing={1}>
              <Grid>
                <MdEditor
                  value={content}
                  config={{
                    view: { menu: true, md: true },
                    canView: { fullScreen: false },
                  }}
                  renderHTML={(text) => mdParser.render(text)}
                  onChange={({ text }) => setContent(text)}
                />
              </Grid>
              <Grid>
                <Button
                  variant="outlined"
                  onClick={async () => {
                    const data = await postComment(
                      contentType,
                      contentId,
                      metadata.id,
                      metadata.avatar,
                      content
                    );
                    setComments((comments) => [...comments, data]);
                    setIsCompose(false);
                    setContent("");
                  }}
                >
                  {t("comment:send")}
                </Button>
              </Grid>
            </ColumnGrid>
          ) : (
            <Button variant="outlined" onClick={() => setIsCompose(true)}>
              {t("comment:write")}
            </Button>
          )}
        </Grid>
      )}
      <Grid size={12}>
        <Box
          sx={{
            margin: "2% 0",
          }}
        />
      </Grid>
      {comments.length ? (
        comments.map((comm) => (
          <Fragment key={comm.id}>
            <Grid size={12}>
              <CommentBlock
                comment={comm}
                // onThumbsUp={async (id) => {
                //   await patchCommentLike(contentType, contentId, id);
                // }}
                onReport={async (id) => {
                  setIsReportOpen(true);
                  setReportId(id);
                }}
              />
            </Grid>
            <Grid size={12}>
              <Divider />
            </Grid>
          </Fragment>
        ))
      ) : (
        <Typography>{t("comment:no_comment_yet")}</Typography>
      )}
      <Dialog
        open={isReportOpen}
        onClose={() => {
          setIsReportOpen(false);
          setReportContent("");
          setReportId(0);
        }}
      >
        <DialogTitle>{t("comment:report-abuse.title")}</DialogTitle>
        <DialogContent>
          <DialogContentText>
            <Typography>{t("comment:report-abuse.description")}</Typography>
          </DialogContentText>
          <br />
          <FormControl>
            <InputLabel>{t("comment:report-abuse.reason.label")}</InputLabel>
            <Select
              value={reportReason}
              onChange={(ev) =>
                setReportReason(ev.target.value as CommentAbuseReason)
              }
              style={{ minWidth: "150px" }}
            >
              <MenuItem value="OTHER">
                {t("comment:report-abuse.reason.other")}
              </MenuItem>
              <MenuItem value="BAD_WORDS">
                {t("comment:report-abuse.reason.bad_words")}
              </MenuItem>
              <MenuItem value="DISCRIMINATION">
                {t("comment:report-abuse.reason.discrimination")}
              </MenuItem>
            </Select>
          </FormControl>
          <TextField
            fullWidth
            value={reportContent}
            margin="dense"
            label={t("comment:report-abuse.content")}
            type="text"
            onChange={(ev) => setReportContent(ev.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button
            onClick={async () => {
              await postCommentAbuse(
                contentType,
                contentId,
                reportId,
                reportReason,
                reportContent
              );
              // const idx = tmpComments.findIndex(
              //   (comm) => comm.id === reportId
              // )!;
              // setTmpComments([
              //   ...tmpComments.slice(0, idx),
              //   ...tmpComments.slice(idx + 1),
              // ]);
              // setIsReportSuccess(true);
              showSuccess(t("comment:report-abuse.success"));
              setIsReportOpen(false);
            }}
            color="primary"
          >
            {t("common:submit")}
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
});

export default Comment;
