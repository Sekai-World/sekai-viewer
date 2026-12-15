import { useRef, useState } from "react";
import type { EventRankingResponse } from "../../types.d";
import { useToggle } from "../../utils";
import type { ClockAlignedRefresh } from "../../utils/clockAlignedRefresh";

/** Ranking state shared by the event tracker and the World Link chapter tracker. */
export function useRankingState() {
  const [rtRanking, setRtRanking] = useState<EventRankingResponse[]>([]);
  const [rtTime, setRtTime] = useState<Date>();
  const [historyRanking, setHistoryRanking] = useState<EventRankingResponse[]>(
    []
  );
  const [historyTime, setHistoryTime] = useState<Date>();
  const [nextRefreshTime, setNextRefreshTime] = useState<Date>();
  const refreshTimerRef = useRef<ClockAlignedRefresh | undefined>(undefined);
  const [isFullRank, toggleIsFullRank] = useToggle(false);
  const [isTimeTravel, toggleIsTimeTravel] = useToggle(false);
  return {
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
  };
}
