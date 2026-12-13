import React, {
  useState,
  useEffect,
  Fragment,
  useReducer,
  useCallback,
} from "react";
import { useTranslation } from "react-i18next";
import { missionTypeReducer } from "../../../stores/reducers";
import { IBeginnerMission } from "../../../types.d";
import { useCachedData, useLocalStorage, useToggle } from "../../../utils";
import InfiniteScroll from "../../../components/helpers/InfiniteScroll";
import GridView from "./GridView";
import TypographyHeader from "../../../components/styled/TypographyHeader";
import ContainerContent from "../../../components/styled/ContainerContent";
import MissionFilterPanel from "../../../components/filter/MissionFilterPanel";

type ViewGridType = "grid" | "agenda" | "comfy";

const ListCard: { [key: string]: React.FC<{ data?: IBeginnerMission }> } = {
  grid: GridView,
};

function getPaginatedHonorMissions(
  events: IBeginnerMission[],
  page: number,
  limit: number
) {
  return events.slice(limit * (page - 1), limit * page);
}

const BeginnerMissionList: React.FC<unknown> = () => {
  const { t } = useTranslation();

  const [beginnerMissionsCache] =
    useCachedData<IBeginnerMission>("beginnerMissions");

  const [beginnerMissions, setBeginnerMissions] = useState<IBeginnerMission[]>(
    []
  );

  const [viewGridType] = useState<ViewGridType>(
    (localStorage.getItem("event-list-grid-view-type") ||
      "grid") as ViewGridType
  );
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(12);
  const [lastQueryFin, setLastQueryFin] = useState<boolean>(true);
  const [isReady, setIsReady] = useState<boolean>(false);
  const [filterOpen, toggleFilterOpen] = useToggle(false);
  const [missionTypeSelected, dispatchMissionTypeSelected] = useReducer(
    missionTypeReducer,
    JSON.parse(
      localStorage.getItem("mission-beginner-list-filter-type") || "[]"
    )
  );
  const [sortedCache, setSortedCache] = useState<IBeginnerMission[]>([]);

  const [sortType, setSortType] = useLocalStorage<string>(
    "mission-beginner-list-filter-sort-type",
    "asc"
  );
  const [sortBy, setSortBy] = useLocalStorage<string>(
    "mission-beginner-list-filter-sort-by",
    "id"
  );

  useEffect(() => {
    document.title = t("title:beginnerMissionList");
  }, [t]);

  useEffect(() => {
    if (beginnerMissionsCache?.length) {
      let result = [...beginnerMissionsCache];
      // do filter
      if (missionTypeSelected.length) {
        result = result.filter((c) =>
          missionTypeSelected.some((mt) => c.beginnerMissionType.includes(mt))
        );
      }
      switch (sortBy) {
        case "id":
        case "seq":
          result = result.sort((a, b) =>
            sortType === "asc" ? a[sortBy] - b[sortBy] : b[sortBy] - a[sortBy]
          );
          break;
      }
      setSortedCache(result);
      setBeginnerMissions([]);
      setPage(0);
    }
  }, [beginnerMissionsCache, missionTypeSelected, sortBy, sortType]);

  useEffect(() => {
    setBeginnerMissions((events) => [
      ...events,
      ...getPaginatedHonorMissions(sortedCache, page, limit),
    ]);
    setLastQueryFin(true);
  }, [page, limit, setLastQueryFin, sortedCache]);

  useEffect(() => {
    setIsReady(!!beginnerMissionsCache?.length);
  }, [beginnerMissionsCache?.length]);

  const callback = useCallback(
    (
      entries: readonly IntersectionObserverEntry[],
      setHasMore: React.Dispatch<React.SetStateAction<boolean>>
    ) => {
      if (!isReady) return;
      if (
        entries[0].isIntersecting &&
        lastQueryFin &&
        (!sortedCache.length || sortedCache.length > page * limit)
      ) {
        setPage((page) => page + 1);
        setLastQueryFin(false);
      } else if (sortedCache.length && sortedCache.length <= page * limit) {
        setHasMore(false);
      }
    },
    [isReady, lastQueryFin, limit, page, sortedCache.length]
  );

  return (
    <Fragment>
      <TypographyHeader>
        {t("common:mission.main")} - {t("common:mission.beginner")}
      </TypographyHeader>
      <ContainerContent>
        <MissionFilterPanel
          filterOpen={filterOpen}
          onToggleFilterOpen={() => toggleFilterOpen()}
          missionTypes={["make", "clear", "read", "buy", "achieve"]}
          missionTypeSelected={missionTypeSelected}
          dispatchMissionTypeSelected={dispatchMissionTypeSelected}
          storeName="mission-beginner-list-filter-type"
          sortType={sortType}
          onSortTypeChange={setSortType}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          nestRowsInTypeRow
        />
        <InfiniteScroll<IBeginnerMission>
          ViewComponent={ListCard[viewGridType]}
          callback={callback}
          data={beginnerMissions}
          gridSize={
            (
              {
                grid: {
                  xs: 12,
                  md: 6,
                },
                agenda: {
                  xs: 12,
                },
                comfy: {
                  xs: 12,
                },
              } as const
            )[viewGridType]
          }
        />
      </ContainerContent>
    </Fragment>
  );
};

export default BeginnerMissionList;
