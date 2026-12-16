import {
  CircularProgress,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  // Typography,
  useTheme,
} from "@mui/material";
import { observer } from "mobx-react-lite";
import React, { Fragment, useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Brush,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useRootStore } from "../../stores/root";
import { EventGraphRanking, EventRankingResponse } from "../../types.d";
import { useEventTrackerAPI } from "../../utils/eventTracker";

type EventChartData = {
  time: number;
} & Partial<Record<`T${EventGraphRanking}`, number>> &
  Partial<Record<`T${EventGraphRanking}_name`, string>>;

const EventTrackerGraph: React.FC<{
  rtRanking?: EventRankingResponse;
  ranking: EventGraphRanking;
  eventId: number;
  mobileTable?: boolean;
  charaId?: number;
}> = observer(
  ({ rtRanking, ranking, eventId, mobileTable = false, charaId }) => {
    const theme = useTheme();
    const { t } = useTranslation();
    const { region } = useRootStore();

    const { getGraph, getChapterGraph } = useEventTrackerAPI(region);

    const [speedAllTime, setSpeedAllTime] = useState("N/A");
    const [speedLast24h, setSpeedLast24h] = useState("N/A");
    const [speedLast1h, setSpeedLast1h] = useState("N/A");

    const [isShowChart, setIsShowChart] = useState(false);

    const [chartData, setChartData] = useState<EventChartData[]>([]);

    useEffect(() => {
      if (rtRanking) {
        setChartData((chartData) => [
          ...chartData,
          Object.assign(
            {
              time: new Date(rtRanking.timestamp).getTime(),
            } as EventChartData,
            {
              [`T${ranking}`]: rtRanking.score,
              [`T${ranking}_name`]: rtRanking.userName,
            }
          ),
        ]);
      }
    }, [ranking, rtRanking]);

    useEffect(() => {
      if (chartData.length) {
        setSpeedAllTime(() => {
          const last = chartData[chartData.length - 1];
          const rankingKey = `T${ranking}` as const;
          const first = chartData.find((cd) => cd[rankingKey]);
          if (!first) {
            return t("event:no_enough_data");
          }
          return (
            (last[rankingKey]! - first[rankingKey]!) /
            ((last.time - first.time) / 1000 / 3600)
          ).toFixed(2);
        });
        setSpeedLast24h(() => {
          const last = chartData[chartData.length - 1];
          const rankingKey = `T${ranking}` as const;
          let first;
          if (last.time - chartData[0].time <= 24 * 3600 * 1000) {
            // no enough 24h data
            first = chartData.find((cd) => cd[rankingKey]);
          } else {
            first = chartData
              .slice()
              .reverse()
              .find((cd) => cd.time <= last.time - 24 * 3600 * 1000)!;
          }
          if (!first) {
            return t("event:no_enough_data");
          }
          return (
            (last[rankingKey]! - first[rankingKey]!) /
            ((last.time - first.time) / 1000 / 3600)
          ).toFixed(2);
        });
        setSpeedLast1h(() => {
          const last = chartData[chartData.length - 1];
          const rankingKey = `T${ranking}` as const;
          let first;
          if (last.time - chartData[0].time <= 1 * 3600 * 1000) {
            // no enough 1h data
            first = chartData.find((cd) => cd[rankingKey]);
          } else {
            first = chartData
              .slice()
              .reverse()
              .find((cd) => cd.time <= last.time - 1 * 3600 * 1000)!;
          }
          if (!first) {
            return t("event:no_enough_data");
          }
          return (
            (last[rankingKey]! - first[rankingKey]!) /
            ((last.time - first.time) / 1000 / 3600)
          ).toFixed(2);
        });
      }
    }, [chartData, chartData.length, ranking, t]);

    const handleFetchGraph = useCallback(async () => {
      const data: EventRankingResponse[] = charaId
        ? await getChapterGraph(eventId, charaId, ranking)
        : await getGraph(eventId, ranking);
      const baseData: typeof chartData = data.map((_data) => ({
        time: new Date(_data.timestamp).getTime(),
      }));
      data.forEach((_data) => {
        const _idx = baseData.findIndex(
          (bd) => bd.time === new Date(_data.timestamp).getTime()
        );
        if (_idx !== -1) {
          baseData[_idx][`T${ranking}`] = _data.score;
          baseData[_idx][`T${ranking}_name`] = _data.userName;
        } else {
          baseData.push({
            time: new Date(_data.timestamp).getTime(),
            [`T${ranking}`]: _data.score,
            [`T${ranking}_name`]: _data.userName,
          });
        }
      });
      setChartData(baseData);
      setIsShowChart(true);
    }, [charaId, eventId, getChapterGraph, getGraph, ranking]);

    useEffect(() => {
      setIsShowChart(false);
      handleFetchGraph().catch((error: unknown) => {
        console.error("Failed to load ranking graph:", error);
      });
    }, [handleFetchGraph]);

    return isShowChart ? (
      <Fragment>
        <Grid
          container
          sx={(theme) => ({
            marginTop: theme.spacing(2),
            marginBottom: theme.spacing(2),
          })}
        >
          <Grid size={12}>
            <Paper variant={mobileTable ? "elevation" : "outlined"}>
              <ResponsiveContainer height={500}>
                <LineChart data={chartData}>
                  <CartesianGrid
                    stroke={theme.palette.divider}
                    strokeDasharray="10 10"
                  />
                  <XAxis
                    dataKey="time"
                    scale="time"
                    type="number"
                    domain={["auto", "auto"]}
                    tickFormatter={(tick) => new Date(tick).toLocaleString()}
                  />
                  <YAxis type="number" domain={["auto", "auto"]} />
                  <Brush
                    dataKey="time"
                    tickFormatter={(tick) => new Date(tick).toLocaleString()}
                  />
                  <Tooltip
                    labelFormatter={(label) =>
                      new Date(Number(label)).toLocaleString()
                    }
                    contentStyle={{
                      backgroundColor: theme.palette.background.default,
                    }}
                    formatter={(value, name, props) => {
                      return [
                        `${value} - ${props.payload[`${name}_name`]}`,
                        name,
                      ];
                    }}
                  />
                  <Legend />
                  <Line
                    // type="natural"
                    dataKey={`T${ranking}`}
                    dot={false}
                    // stroke={colorArray[idx]}
                    // hide={lineProps[`T${ranking}`] === "disabled"}
                    strokeWidth={4}
                    // strokeOpacity={
                    //   !lineProps.hover || lineProps.hover === `T${ranking}`
                    //     ? 1
                    //     : 0.4
                    // }
                  />
                </LineChart>
              </ResponsiveContainer>
            </Paper>
          </Grid>
        </Grid>
        {mobileTable ? (
          <TableContainer
            component={Paper}
            variant={mobileTable ? "elevation" : "outlined"}
            sx={(theme) => ({
              marginTop: theme.spacing(2),
              marginBottom: theme.spacing(2),
            })}
          >
            <Table size="small">
              <TableBody>
                <TableRow>
                  <TableCell>{t("event:speedTable.head.all_time")}</TableCell>
                  <TableCell align="center">{speedAllTime}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>{t("event:speedTable.head.last_24h")}</TableCell>
                  <TableCell align="center">{speedLast24h}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>{t("event:speedTable.head.last_1h")}</TableCell>
                  <TableCell align="center">{speedLast1h}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <TableContainer
            component={Paper}
            variant="outlined"
            sx={(theme) => ({
              marginTop: theme.spacing(2),
              marginBottom: theme.spacing(2),
            })}
          >
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t("event:ranking")}</TableCell>
                  <TableCell align="center">
                    {t("event:speedTable.head.all_time")}
                  </TableCell>
                  <TableCell align="center">
                    {t("event:speedTable.head.last_24h")}
                  </TableCell>
                  <TableCell align="center">
                    {t("event:speedTable.head.last_1h")}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                <TableRow>
                  <TableCell>T{ranking}</TableCell>
                  <TableCell align="center">{speedAllTime}</TableCell>
                  <TableCell align="center">{speedLast24h}</TableCell>
                  <TableCell align="center">{speedLast1h}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Fragment>
    ) : (
      <CircularProgress size={24} />
    );
  }
);

export default EventTrackerGraph;
