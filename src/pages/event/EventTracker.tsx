import {
  Alert,
  Autocomplete,
  Button,
  CircularProgress,
  FormControlLabel,
  FormGroup,
  // Divider,
  Grid,
  Paper,
  Slider,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
dayjs.extend(relativeTime);
import React, {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import {
  EventPrediction,
  EventRankingResponse,
  IEventInfo,
  IWorldBloom,
  IWorldBloomChapterRankingRewardRange,
} from "../../types.d";
import { useCachedData, useQuery, useToggle } from "../../utils";
import { shouldShowWorldBloomChapterTracking } from "../../utils/worldBloom";
import { useCurrentEvent } from "../../utils/apiClient";
import { useRankingState } from "./useRankingState";
import { useEventTrackerAPI } from "../../utils/eventTracker";
import { useAssetI18n } from "../../utils/i18n";
import { ClockAlignedRefresh } from "../../utils/clockAlignedRefresh";
import { HistoryMobileRow, LiveMobileRow } from "./EventTrackerMobileRow";
// import DegreeImage from "../../components/widgets/DegreeImage";
import { observer } from "mobx-react-lite";
import { useDebouncedCallback } from "use-debounce";
import ContainerContent from "../../components/styled/ContainerContent";
import TypographyHeader from "../../components/styled/TypographyHeader";
import Countdown from "../../components/widgets/Countdown";
import { useRootStore } from "../../stores/root";
import EventTrackerChapters from "./EventTrackerChapters";
import { HistoryRow, LiveRow } from "./EventTrackerTableRow";

const EventTracker: React.FC<unknown> = observer(() => {
  const query = useQuery();
  const theme = useTheme();
  const { t } = useTranslation();
  const { getTranslated } = useAssetI18n();
  const {
    settings: { contentTransMode },
    region,
  } = useRootStore();
  const {
    getLive,
    getEventPred,
    getEventTimePoints,
    getEventRankingsByTimestamp,
    getEventLastRankings,
  } = useEventTrackerAPI(region);
  const { currEvent, isLoading: isCurrEventLoading } = useCurrentEvent();

  const isMobile = useMediaQuery(theme.breakpoints.down("md"));

  const [events] = useCachedData<IEventInfo>("events");
  const [selectedEvent, setSelectedEvent] = useState<{
    name: string;
    id: number;
  } | null>(null);
  const [selectedEventId, setSelectedEventId] = useState(0);
  // const [fetchProgress, setFetchProgress] = useState(0);
  const [isFetching, setIsFetching] = useState(false);

  const [worldBlooms] = useCachedData<IWorldBloom>("worldBlooms");
  const [worldBloomChapters, setWorldBloomChapters] = useState<IWorldBloom[]>(
    []
  );
  const [worldBloomChapterRankingRewardRanges] =
    useCachedData<IWorldBloomChapterRankingRewardRange>(
      "worldBloomChapterRankingRewardRanges"
    );
  const [worldBloomChapterRankingRewards, setWorldBloomChapterRankingRewards] =
    useState<IWorldBloomChapterRankingRewardRange[]>([]);

  const {
    rtRanking,
    setRtRanking,
    rtTime,
    setRtTime,
    historyRanking,
    setHistoryRanking,
    historyTime,
    setHistoryTime,
    nextRefreshTime,
    setNextRefreshTime,
    refreshTimerRef,
    isFullRank,
    toggleIsFullRank,
    isTimeTravel,
    toggleIsTimeTravel,
  } = useRankingState();
  // const [isGetPred, toggleIsGetPred] = useToggle(false);
  const [eventDuration, setEventDuration] = useState(0);
  const predTimerRef = useRef<ClockAlignedRefresh | undefined>(undefined);
  const [predData, setPredData] = useState<EventPrediction>();
  const [timePoints, setTimePoints] = useState<Date[]>([]);
  const [sliderTime, setSliderTime] = useState<Date>();
  const [sliderDefaultTime, setSliderDefaultTime] = useState<Date>();
  const [sliderTimeRanking, setSliderTimeRanking] = useState<
    EventRankingResponse[]
  >([]);
  const [fetchingTimePoints, toggleFetchingTimePoints] = useToggle(false);

  const fullRank = useMemo(
    () => [
      1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 100, 200, 300, 400, 500,
      1000, 2000, 3000, 4000, 5000, 10000, 20000, 30000, 40000, 50000, 100000,
    ],
    []
  );

  const critialRank = useMemo(
    () => [1, 2, 3, 10, 100, 1000, 5000, 10000, 50000, 100000],
    []
  );

  useEffect(() => {
    document.title = t("title:eventTracker");
  }, [t]);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current) refreshTimerRef.current.stop();
    };
  }, [refreshTimerRef]);

  useEffect(() => {
    return () => {
      if (predTimerRef.current) predTimerRef.current.stop();
    };
  }, []);

  const refreshRealtimeData = useCallback(async () => {
    setIsFetching(true);
    try {
      const data = await getLive();
      setRtRanking(data);
      setRtTime(new Date(data[0].timestamp));
    } finally {
      setIsFetching(false);
    }
  }, [getLive, setRtRanking, setRtTime]);

  const refreshPrediction = useCallback(async () => {
    const data = await getEventPred();
    setPredData(data);
  }, [getEventPred]);

  const getHistoryData = useCallback(
    async (eventId: number) => {
      setIsFetching(true);
      const data = await getEventLastRankings(eventId);

      if (!!data) {
        setHistoryTime(new Date(data[0].timestamp));
        setHistoryRanking(data);
      } else {
        setHistoryTime(undefined);
        setHistoryRanking([]);
      }

      setIsFetching(false);
    },
    [getEventLastRankings, setHistoryRanking, setHistoryTime]
  );

  const handleFetchGraph = useCallback(
    async (eventId: number) => {
      if (!events || !events.length) return;
      setSelectedEventId(0);
      setRtRanking([]);
      setRtTime(undefined);
      setHistoryRanking([]);
      setHistoryTime(undefined);
      setPredData(undefined);
      setNextRefreshTime(undefined);
      setTimePoints([]);
      setSliderTime(undefined);
      setSliderDefaultTime(undefined);
      setSliderTimeRanking([]);

      // setFetchProgress(0);
      // setIsFetching(true);
      if (!eventId) {
        // setIsFetching(false);
        return;
      }

      // real time data
      const event = events.find((elem) => elem.id === eventId)!;
      if (currEvent && currEvent?.eventId === eventId) {
        // get realtime data from live endpoint
        const currentTime = Date.now();
        if (
          event &&
          currentTime >= event.startAt &&
          currentTime < event.aggregateAt
        ) {
          const refreshTimer = new ClockAlignedRefresh({
            minuteInterval: 3,
            second: 10,
            tick: function (this: ClockAlignedRefresh) {
              const currentTime = Date.now();
              if (currentTime >= event.aggregateAt) this.stop();
              else {
                refreshRealtimeData().catch((error: unknown) => {
                  console.error("Failed to refresh realtime ranking:", error);
                });
                setEventDuration(currentTime - event.startAt);
                setNextRefreshTime(new Date(this.nextDate().valueOf()));
              }
            },
          });
          refreshTimer.start();
          refreshTimerRef.current = refreshTimer;
          refreshRealtimeData().catch((error: unknown) => {
            console.error("Failed to refresh realtime ranking:", error);
          });
          setEventDuration(currentTime - event.startAt);
          setNextRefreshTime(new Date(refreshTimer.nextDate().valueOf()));

          if (
            region === "jp" &&
            currentTime >= event.startAt + 24 * 3600 * 1000
          ) {
            const predTimer = new ClockAlignedRefresh({
              minuteInterval: 30,
              second: 0,
              tick: function (this: ClockAlignedRefresh) {
                const currentTime = Date.now();
                if (currentTime >= event.rankingAnnounceAt) this.stop();
                else {
                  refreshPrediction().catch((error: unknown) => {
                    console.error(
                      "Failed to refresh ranking prediction:",
                      error
                    );
                  });
                }
              },
            });
            predTimer.start();
            predTimerRef.current = predTimer;
            refreshPrediction().catch((error: unknown) => {
              console.error("Failed to refresh ranking prediction:", error);
            });
          }
        } else if (event && currentTime >= event.aggregateAt) {
          getHistoryData(event.id).catch((error: unknown) => {
            console.error("Failed to load ranking history:", error);
          });
          setEventDuration(event.aggregateAt - event.startAt);
        }
      } else {
        getHistoryData(event.id).catch((error: unknown) => {
          console.error("Failed to load ranking history:", error);
        });
        setEventDuration(event.aggregateAt - event.startAt);
      }

      setSelectedEventId(eventId);
      // setIsFetching(false);
    },
    [
      currEvent,
      events,
      getHistoryData,
      refreshPrediction,
      refreshRealtimeData,
      region,
      refreshTimerRef,
      setHistoryRanking,
      setHistoryTime,
      setNextRefreshTime,
      setRtRanking,
      setRtTime,
    ]
  );

  useEffect(() => {
    if (currEvent && events) {
      if (query.get("id") && !Number.isNaN(Number(query.get("id")))) {
        if (events.length) {
          const ev = events.find((elem) => elem.id === Number(query.get("id")));
          if (ev) {
            setSelectedEvent({
              name: getTranslated(`event_name:${query.get("id")}`, ev.name),
              id: ev.id,
            });
            void handleFetchGraph(ev.id);
          }
        }
      } else {
        setSelectedEvent({
          name: getTranslated(
            `event_name:${currEvent.eventId}`,
            currEvent.eventJson.name
          ),
          id: currEvent.eventId,
        });
        void handleFetchGraph(currEvent.eventId);
      }
    }
  }, [
    contentTransMode,
    currEvent,
    events,
    getTranslated,
    handleFetchGraph,
    query,
  ]);

  useEffect(() => {
    if (
      selectedEventId &&
      worldBlooms?.length &&
      worldBloomChapterRankingRewardRanges?.length
    ) {
      const chapters = worldBlooms.filter(
        (wb) => wb.eventId === selectedEventId
      );
      setWorldBloomChapters(chapters);

      if (chapters.length) {
        const chapterRewards = worldBloomChapterRankingRewardRanges.filter(
          (r) => r.eventId === selectedEventId
        );
        setWorldBloomChapterRankingRewards(chapterRewards);
      }
    }
  }, [selectedEventId, worldBloomChapterRankingRewardRanges, worldBlooms]);

  const handleSliderChange = useDebouncedCallback(
    async (_, value: number | number[]) => {
      // setSliderTimeRanking([]);
      toggleFetchingTimePoints();
      setSliderTime(new Date(value as number));
      setSliderTimeRanking(
        (
          await getEventRankingsByTimestamp(
            selectedEventId,
            new Date(value as number)
          )
        ).data.eventRankings
      );
      toggleFetchingTimePoints();
    },
    200
  );

  const handleTimeTravelChange = useCallback(
    async (_: React.ChangeEvent<HTMLInputElement>, checked: boolean) => {
      if (checked && !timePoints.length) {
        toggleFetchingTimePoints();
        const tps = (await getEventTimePoints(selectedEventId)).data.map(
          (dateString) => new Date(dateString)
        );
        setTimePoints(tps);
        setSliderTime(tps[tps.length - 1]);
        setSliderDefaultTime(tps[tps.length - 1]);
        setSliderTimeRanking(
          (
            await getEventRankingsByTimestamp(
              selectedEventId,
              tps[tps.length - 1]
            )
          ).data.eventRankings
        );
        toggleFetchingTimePoints();
      }
      toggleIsTimeTravel();
    },
    [
      getEventRankingsByTimestamp,
      getEventTimePoints,
      selectedEventId,
      timePoints.length,
      toggleFetchingTimePoints,
      toggleIsTimeTravel,
    ]
  );

  return (
    <Fragment>
      <TypographyHeader>{t("common:eventTracker")}</TypographyHeader>
      <ContainerContent>
        <Grid
          container
          spacing={1}
          sx={{
            alignItems: "center",
          }}
        >
          <Grid
            sx={{
              width: "100%",
              maxWidth: 300,
            }}
          >
            <Autocomplete
              options={(events || [])
                .slice()
                .reverse()
                .filter((ev) => ev.startAt <= new Date().getTime())
                .map((ev) => ({
                  name: getTranslated(`event_name:${ev.id}`, ev.name),
                  id: ev.id,
                }))}
              getOptionLabel={(option) => option.name}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={t("event:tracker.select.event_name")}
                />
              )}
              value={selectedEvent}
              autoComplete
              onChange={(_, value) => {
                if (!!value) {
                  setSelectedEvent(value);
                  if (refreshTimerRef.current) refreshTimerRef.current.stop();
                  refreshTimerRef.current = undefined;
                  if (predTimerRef.current) predTimerRef.current.stop();
                  predTimerRef.current = undefined;
                  void handleFetchGraph(value.id);
                }
              }}
              disabled={isCurrEventLoading || isFetching}
              size="small"
            />
          </Grid>
          <Grid>
            <Button
              variant="contained"
              onClick={() => {
                setSelectedEvent({
                  name: getTranslated(
                    `event_name:${currEvent.eventId}`,
                    currEvent.eventJson.name
                  ),
                  id: currEvent.eventId,
                });
                if (refreshTimerRef.current) refreshTimerRef.current.stop();
                refreshTimerRef.current = undefined;
                if (predTimerRef.current) predTimerRef.current.stop();
                predTimerRef.current = undefined;
                void handleFetchGraph(currEvent.eventId);
              }}
              disabled={isCurrEventLoading || isFetching}
            >
              {t("event:tracker.button.curr_event")}
            </Button>
          </Grid>
          {currEvent && (
            <Grid>
              <Countdown endDate={new Date(currEvent.eventJson.aggregateAt)}>
                <Typography variant="h4">{t("event:alreadyEnded")}</Typography>
              </Countdown>
            </Grid>
          )}
        </Grid>
      </ContainerContent>
      <TypographyHeader>
        {t("event:ranking")} {isFetching && <CircularProgress size="24px" />}
      </TypographyHeader>
      {!!selectedEventId && (!!rtRanking.length || !!historyRanking.length) && (
        <ContainerContent>
          <Typography variant="h6">
            {t("event:realtime")}{" "}
            {isTimeTravel
              ? sliderTime?.toLocaleString()
              : (rtTime || historyTime || new Date(0)).toLocaleString()}
          </Typography>
          {!!nextRefreshTime && (
            <Typography variant="body2" color="textSecondary">
              {t("event:nextfetch")}: {dayjs(nextRefreshTime).fromNow()}
            </Typography>
          )}
          {!!predData && (
            <Typography variant="body2" color="textSecondary">
              {t("event:tracker.pred_at")}:{" "}
              {new Date(predData.data.ts).toLocaleString()}
            </Typography>
          )}
          <FormGroup row>
            <FormControlLabel
              control={
                <Switch
                  checked={isFullRank}
                  onChange={() => toggleIsFullRank()}
                />
              }
              label={t("event:tracker.show_all_rank") as string}
            />
            <FormControlLabel
              control={
                <Switch
                  checked={isTimeTravel}
                  onChange={handleTimeTravelChange}
                  disabled={fetchingTimePoints}
                />
              }
              label={
                <Typography>
                  {t("event:tracker.time_travel_enabled")}{" "}
                  {fetchingTimePoints && <CircularProgress size="12px" />}
                </Typography>
              }
            />
          </FormGroup>
          {isTimeTravel && (
            <Slider
              step={null}
              min={timePoints[0].getTime()}
              max={timePoints[timePoints.length - 1].getTime()}
              marks={timePoints.map((tp) => ({ value: tp.getTime() }))}
              disabled={fetchingTimePoints}
              defaultValue={sliderDefaultTime?.getTime()}
              onChange={handleSliderChange}
            />
          )}
          {region === "jp" &&
            !isTimeTravel &&
            !!rtRanking.length &&
            !!rtTime && (
              <Alert severity="info" sx={{ margin: theme.spacing(1, 0) }}>
                <Typography>
                  {t("event:tracker.tooltip.get_prediction")}
                </Typography>
              </Alert>
            )}
          {!isTimeTravel &&
            !!rtRanking.length &&
            !!rtTime &&
            (isMobile ? (
              <Grid container spacing={1}>
                {events &&
                  (isFullRank ? fullRank : critialRank).map((rank) => (
                    <Grid key={rank} size={12}>
                      <LiveMobileRow
                        rankingData={
                          rtRanking.find((elem) => elem.rank === rank) || {
                            id: -1,
                            eventId: selectedEventId,
                            timestamp: "0",
                            rank,
                            score: 0,
                            userId: "0",
                            userName: "N/A",
                          }
                        }
                        rankingPred={predData?.data[String(rank) as "100"]}
                      />
                    </Grid>
                  ))}
              </Grid>
            ) : (
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell />
                      <TableCell align="center">{t("event:ranking")}</TableCell>
                      <TableCell align="center">
                        {t("event:rankingTable.head.userProfile")}
                      </TableCell>
                      <TableCell align="right">
                        {t("event:rankingTable.head.score")}
                      </TableCell>
                      <TableCell align="right">
                        {t("event:rankingTable.head.speed_per_hour")}
                      </TableCell>
                      <TableCell align="right">
                        {t("event:rankingTable.head.prediction")}
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {events &&
                      (isFullRank ? fullRank : critialRank).map((rank) => (
                        <LiveRow
                          key={rank}
                          rankingReward={events
                            .find((ev) => ev.id === selectedEventId)!
                            .eventRankingRewardRanges.find(
                              (r) => r.toRank === rank
                            )}
                          rankingData={
                            rtRanking.find((elem) => elem.rank === rank) || {
                              id: -1,
                              eventId: selectedEventId,
                              timestamp: "0",
                              rank,
                              score: 0,
                              userId: "0",
                              userName: "N/A",
                            }
                          }
                          eventDuration={eventDuration}
                          rankingPred={predData?.data[String(rank) as "100"]}
                        />
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ))}
          {!isTimeTravel &&
            !!historyRanking.length &&
            !!historyTime &&
            (isMobile ? (
              <Grid container spacing={1}>
                {events &&
                  (isFullRank ? fullRank : critialRank).map((rank) => (
                    <Grid key={rank} size={12}>
                      <HistoryMobileRow
                        rankingData={
                          historyRanking.find((elem) => elem.rank === rank) || {
                            id: -1,
                            eventId: selectedEventId,
                            timestamp: "0",
                            rank,
                            score: 0,
                            userId: "0",
                            userName: "N/A",
                          }
                        }
                        eventId={selectedEvent!.id}
                      />
                    </Grid>
                  ))}
              </Grid>
            ) : (
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell />
                      <TableCell align="center">{t("event:ranking")}</TableCell>
                      <TableCell align="center">
                        {t("event:rankingTable.head.userProfile")}
                      </TableCell>
                      <TableCell align="right">
                        {t("event:rankingTable.head.score")}
                      </TableCell>
                      <TableCell align="right">
                        {t("event:rankingTable.head.speed_per_hour")}
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {events &&
                      (isFullRank ? fullRank : critialRank).map((rank) => (
                        <HistoryRow
                          key={rank}
                          rankingReward={events
                            .find((ev) => ev.id === selectedEventId)!
                            .eventRankingRewardRanges.find(
                              (r) => r.toRank === rank
                            )}
                          rankingData={
                            historyRanking.find(
                              (elem) => elem.rank === rank
                            ) || {
                              id: -1,
                              eventId: selectedEventId,
                              timestamp: "0",
                              rank,
                              score: 0,
                              userId: "0",
                              userName: "N/A",
                            }
                          }
                          eventDuration={eventDuration}
                          eventId={selectedEvent!.id}
                        />
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ))}
          {isTimeTravel &&
            !!sliderTimeRanking.length &&
            (isMobile ? (
              <Grid container spacing={1}>
                {events &&
                  (isFullRank ? fullRank : critialRank).map((rank) => (
                    <Grid key={rank} size={12}>
                      <LiveMobileRow
                        rankingData={
                          sliderTimeRanking.find(
                            (elem) => elem.rank === rank
                          ) || {
                            id: -1,
                            eventId: selectedEventId,
                            timestamp: "0",
                            rank,
                            score: 0,
                            userId: "0",
                            userName: "N/A",
                          }
                        }
                        noPred={true}
                      />
                    </Grid>
                  ))}
              </Grid>
            ) : (
              <TableContainer component={Paper}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell />
                      <TableCell align="center">{t("event:ranking")}</TableCell>
                      <TableCell align="center">
                        {t("event:rankingTable.head.userProfile")}
                      </TableCell>
                      <TableCell align="right">
                        {t("event:rankingTable.head.score")}
                      </TableCell>
                      <TableCell align="right">
                        {t("event:rankingTable.head.speed_per_hour")}
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {events &&
                      (isFullRank ? fullRank : critialRank).map((rank) => (
                        <LiveRow
                          key={rank}
                          rankingReward={events
                            .find((ev) => ev.id === selectedEventId)!
                            .eventRankingRewardRanges.find(
                              (r) => r.toRank === rank
                            )}
                          rankingData={
                            sliderTimeRanking.find(
                              (elem) => elem.rank === rank
                            ) || {
                              id: -1,
                              eventId: selectedEventId,
                              timestamp: "0",
                              rank,
                              score: 0,
                              userId: "0",
                              userName: "N/A",
                            }
                          }
                          eventDuration={eventDuration}
                          noPred={true}
                        />
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ))}
        </ContainerContent>
      )}
      {!!selectedEventId &&
        shouldShowWorldBloomChapterTracking(worldBloomChapters) && (
          <EventTrackerChapters
            eventId={selectedEventId}
            chapters={worldBloomChapters}
            chapterRankingRewards={worldBloomChapterRankingRewards}
          />
        )}
    </Fragment>
  );
});

export default EventTracker;
