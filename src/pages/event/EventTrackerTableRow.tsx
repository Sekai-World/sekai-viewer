import {
  Collapse,
  Grid,
  IconButton,
  TableCell,
  TableRow,
  Typography,
} from "@mui/material";
import { KeyboardArrowUp, KeyboardArrowDown } from "@mui/icons-material";
import React, { Fragment, useEffect, useState } from "react";
import {
  EventRankingResponse,
  EventRankingRewardRange,
  IWorldBloomChapterRankingRewardRange,
} from "../../types.d";
import { CardThumb } from "../../components/widgets/CardThumb";
import CheerfulCarnivalTeamIcon from "../../components/widgets/CheerfulCarnivalTeamIcon";
import DegreeImage from "../../components/widgets/DegreeImage";
import EventTrackerGraph from "./EventTrackerGraph";
import BondsDegreeImage from "../../components/widgets/BondsDegreeImage";

const RankingCells: React.FC<{
  rankingReward?:
    EventRankingRewardRange | IWorldBloomChapterRankingRewardRange;
  rankingData: EventRankingResponse;
  eventDuration: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  carnivalIconUsesRankingEventId?: boolean;
}> = ({
  rankingReward,
  rankingData,
  eventDuration,
  open,
  setOpen,
  carnivalIconUsesRankingEventId = false,
}) => (
  <Fragment>
    <TableCell>
      {!!rankingData.score && (
        <IconButton
          aria-label="expand row"
          size="small"
          onClick={() => setOpen(!open)}
        >
          {open ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
        </IconButton>
      )}
    </TableCell>
    <TableCell>
      {rankingReward ? (
        (() => {
          if (
            "eventRankingRewards" in rankingReward &&
            Array.isArray(rankingReward.eventRankingRewards)
          ) {
            return (
              <DegreeImage
                style={{
                  maxHeight: "40px",
                  minWidth: "160px",
                  maxWidth: "220px",
                }}
                resourceBoxId={
                  rankingReward.eventRankingRewards[0].resourceBoxId
                }
                type="event_ranking_reward"
              />
            );
          } else if ("resourceBoxId" in rankingReward) {
            return (
              <DegreeImage
                style={{
                  maxHeight: "40px",
                  minWidth: "160px",
                  maxWidth: "220px",
                }}
                resourceBoxId={rankingReward.resourceBoxId}
                type="world_bloom_chapter_ranking_reward"
              />
            );
          } else {
            return <Typography>{`# ${rankingData.rank}`}</Typography>;
          }
        })()
      ) : (
        <Typography>{`# ${rankingData.rank}`}</Typography>
      )}
    </TableCell>
    <TableCell>
      <Grid
        container
        spacing={1}
        sx={{
          alignItems: "center",
        }}
      >
        {rankingData.userCheerfulCarnival &&
          rankingData.userCheerfulCarnival.eventId && (
            <Grid size={{ md: 3, lg: 2, xl: 1 }}>
              <CheerfulCarnivalTeamIcon
                eventId={
                  carnivalIconUsesRankingEventId
                    ? rankingData.eventId
                    : rankingData.userCheerfulCarnival.eventId
                }
                teamId={rankingData.userCheerfulCarnival.cheerfulCarnivalTeamId}
              />
            </Grid>
          )}
        <Grid size={{ md: 8, lg: 9, xl: 10 }}>
          <Typography style={{ minWidth: "100px" }}>
            {rankingData.userName}
          </Typography>
        </Grid>
      </Grid>
    </TableCell>
    <TableCell>
      <Typography align="right" style={{ minWidth: "80px" }}>
        {rankingData.score}
      </Typography>
    </TableCell>
    <TableCell>
      <Typography align="right" style={{ minWidth: "80px" }}>
        {Math.round(rankingData.score / (eventDuration / 1000 / 3600))}
      </Typography>
    </TableCell>
  </Fragment>
);

const ProfileDetail: React.FC<{ rankingData: EventRankingResponse }> = ({
  rankingData,
}) => (
  <Grid size={{ xs: 9, sm: 10, md: 11 }}>
    <Grid container>
      <Grid size={12}>
        <Typography
          variant="subtitle1"
          sx={{
            fontWeight: "bold",
          }}
        >
          {rankingData.userName}
        </Typography>
        {rankingData.userProfile && (
          <Typography variant="subtitle2">
            {rankingData.userProfile.word}
          </Typography>
        )}
      </Grid>
      {rankingData.userProfile && !rankingData.userProfileHonors && (
        <Grid container spacing={1} size={12}>
          {rankingData.userProfile.honorId1 && (
            <Grid size={{ xs: 4, md: 3, lg: 2 }}>
              <DegreeImage
                honorId={rankingData.userProfile.honorId1}
                honorLevel={rankingData.userProfile.honorLevel1}
              />
            </Grid>
          )}
          {rankingData.userProfile.honorId2 && (
            <Grid size={{ xs: 4, md: 3, lg: 2 }}>
              <DegreeImage
                honorId={rankingData.userProfile.honorId2}
                honorLevel={rankingData.userProfile.honorLevel2}
              />
            </Grid>
          )}
          {rankingData.userProfile.honorId3 && (
            <Grid size={{ xs: 4, md: 3, lg: 2 }}>
              <DegreeImage
                honorId={rankingData.userProfile.honorId3}
                honorLevel={rankingData.userProfile.honorLevel3}
              />
            </Grid>
          )}
        </Grid>
      )}
      {rankingData.userProfile && rankingData.userProfileHonors && (
        <Grid container spacing={1} size={12}>
          {rankingData.userProfileHonors.map((honor) => (
            <Grid key={honor.honorId} size={{ xs: 12, md: 4 }}>
              {honor.profileHonorType === "normal" ? (
                <DegreeImage
                  honorId={honor.honorId}
                  honorLevel={honor.honorLevel}
                />
              ) : honor.profileHonorType === "bonds" ? (
                <BondsDegreeImage
                  honorId={honor.honorId}
                  bondsHonorWordId={honor.bondsHonorWordId!}
                  type={honor.profileHonorType}
                  viewType={honor.bondsHonorViewType}
                  honorLevel={honor.honorLevel}
                />
              ) : null}
            </Grid>
          ))}
        </Grid>
      )}
    </Grid>
  </Grid>
);

export const HistoryRow: React.FC<{
  rankingReward?:
    EventRankingRewardRange | IWorldBloomChapterRankingRewardRange;
  rankingData: EventRankingResponse;
  eventDuration: number;
  eventId: number;
  charaId?: number;
}> = ({ rankingReward, rankingData, eventDuration, eventId, charaId }) => {
  const [open, setOpen] = useState(false);

  return (
    <Fragment>
      <TableRow
        sx={{
          "& > *": {
            borderBottom: "unset",
          },
        }}
        key={rankingData.userId}
        onClick={() => !!rankingData.score && setOpen(!open)}
      >
        <RankingCells
          rankingReward={rankingReward}
          rankingData={rankingData}
          eventDuration={eventDuration}
          open={open}
          setOpen={setOpen}
        />
      </TableRow>
      <TableRow>
        <TableCell colSpan={5} style={{ paddingTop: 0, paddingBottom: 0 }}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Grid
              container
              spacing={2}
              sx={{
                alignItems: "center",
              }}
            >
              <Grid size={{ xs: 2, md: 1 }}>
                {rankingData.userCard && (
                  <CardThumb
                    cardId={rankingData.userCard.cardId}
                    trained={
                      rankingData.userCard.defaultImage === "special_training"
                    }
                  />
                )}
              </Grid>
              <ProfileDetail rankingData={rankingData} />
            </Grid>
            <Grid container>
              <Grid size={12}>
                <Grid size={12}>
                  <EventTrackerGraph
                    ranking={rankingData.rank as 1}
                    eventId={eventId}
                    charaId={charaId}
                  />
                </Grid>
              </Grid>
            </Grid>
          </Collapse>
        </TableCell>
      </TableRow>
    </Fragment>
  );
};

export const LiveRow: React.FC<{
  rankingReward?:
    EventRankingRewardRange | IWorldBloomChapterRankingRewardRange;
  rankingData: EventRankingResponse;
  eventDuration: number;
  rankingPred?: number;
  noPred?: boolean;
  charaId?: number;
}> = ({
  rankingReward,
  rankingData,
  eventDuration,
  rankingPred,
  noPred = false,
  charaId,
}) => {
  const [open, setOpen] = useState(false);
  const [lastScore, setLastScore] = useState(0);
  const [scoreUpdated, setScoreUpdated] = useState(false);

  useEffect(() => {
    if (!lastScore && rankingData.score) {
      setLastScore(rankingData.score);
      setScoreUpdated(false);
    } else if (lastScore && lastScore !== rankingData.score) {
      setLastScore(rankingData.score);
      setScoreUpdated(true);
      setTimeout(() => setScoreUpdated(false), 850);
    }
  }, [lastScore, rankingData.score]);

  return (
    <Fragment>
      <TableRow
        key={rankingData.userId}
        onClick={() => !!rankingData.score && setOpen(!open)}
        sx={[
          {
            "& > *": {
              borderBottom: "unset",
            },
            transition: "background-color 850ms linear",
          },
          scoreUpdated && { backgroundColor: "warning.main" },
        ]}
      >
        <RankingCells
          rankingReward={rankingReward}
          rankingData={rankingData}
          eventDuration={eventDuration}
          open={open}
          setOpen={setOpen}
          carnivalIconUsesRankingEventId
        />
        {!noPred && (
          <TableCell>
            <Typography align="right">{rankingPred || "N/A"}</Typography>
          </TableCell>
        )}
      </TableRow>
      <TableRow>
        <TableCell colSpan={6} style={{ paddingTop: 0, paddingBottom: 0 }}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Grid
              container
              spacing={2}
              sx={{
                alignItems: "center",
              }}
            >
              {rankingData.userCard && (
                <Grid size={{ xs: 2, md: 1 }}>
                  <CardThumb
                    cardId={rankingData.userCard.cardId}
                    trained={
                      rankingData.userCard.defaultImage === "special_training"
                    }
                    level={rankingData.userCard.level}
                    masterRank={rankingData.userCard.masterRank}
                  />
                </Grid>
              )}
              <ProfileDetail rankingData={rankingData} />
            </Grid>
            <Grid container>
              <Grid size={12}>
                <EventTrackerGraph
                  rtRanking={rankingData}
                  ranking={rankingData.rank as 1}
                  eventId={rankingData.eventId}
                  charaId={charaId}
                />
              </Grid>
            </Grid>
          </Collapse>
        </TableCell>
      </TableRow>
    </Fragment>
  );
};
