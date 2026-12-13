import React, {
  useState,
  useEffect,
  Fragment,
  useReducer,
  useCallback,
} from "react";
import { useTranslation } from "react-i18next";
import { missionTypeReducer } from "../../../stores/reducers";
import { INormalMission } from "../../../types.d";
import { useCachedData, useLocalStorage, useToggle } from "../../../utils";
import InfiniteScroll from "../../../components/helpers/InfiniteScroll";
import GridView from "./GridView";
import TypographyHeader from "../../../components/styled/TypographyHeader";
import ContainerContent from "../../../components/styled/ContainerContent";
import MissionFilterPanel from "../../../components/filter/MissionFilterPanel";

type ViewGridType = "grid" | "agenda" | "comfy";

const ListCard: { [key: string]: React.FC<{ data?: INormalMission }> } = {
  grid: GridView,
};

function getPaginatedHonorMissions(
  events: INormalMission[],
  page: number,
  limit: number
) {
  return events.slice(limit * (page - 1), limit * page);
}

const NormalMissionList: React.FC<unknown> = () => {
  const { t } = useTranslation();

  const [normalMissionsCache] = useCachedData<INormalMission>("normalMissions");

  const [normalMissions, setNormalMissions] = useState<INormalMission[]>([]);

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
    JSON.parse(localStorage.getItem("mission-normal-list-filter-type") || "[]")
  );
  const [sortedCache, setSortedCache] = useState<INormalMission[]>([]);

  const [sortType, setSortType] = useLocalStorage<string>(
    "mission-normal-list-filter-sort-type",
    "asc"
  );
  const [sortBy, setSortBy] = useLocalStorage<string>(
    "mission-normal-list-filter-sort-by",
    "id"
  );

  useEffect(() => {
    document.title = t("title:normalMissionList");
  }, [t]);

  useEffect(() => {
    if (normalMissionsCache?.length) {
      let result = [...normalMissionsCache];
      // do filter
      if (missionTypeSelected.length) {
        result = result.filter((c) =>
          missionTypeSelected.some((mt) => c.normalMissionType.includes(mt))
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
      setNormalMissions([]);
      setPage(0);
    }
  }, [missionTypeSelected, normalMissionsCache, sortBy, sortType]);

  useEffect(() => {
    setNormalMissions((events) => [
      ...events,
      ...getPaginatedHonorMissions(sortedCache, page, limit),
    ]);
    setLastQueryFin(true);
  }, [page, limit, setLastQueryFin, sortedCache]);

  useEffect(() => {
    setIsReady(!!normalMissionsCache?.length);
  }, [normalMissionsCache?.length]);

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
        {t("common:mission.main")} - {t("common:mission.normal")}
      </TypographyHeader>
      <ContainerContent>
        <MissionFilterPanel
          filterOpen={filterOpen}
          onToggleFilterOpen={() => toggleFilterOpen()}
          missionTypes={[
            "make",
            "skill_level",
            "master_rank",
            "character_rank",
            "set_honor",
            "clear",
            "read",
            "use",
            "buy",
            "inherit",
          ]}
          missionTypeSelected={missionTypeSelected}
          dispatchMissionTypeSelected={dispatchMissionTypeSelected}
          storeName="mission-normal-list-filter-type"
          sortType={sortType}
          onSortTypeChange={setSortType}
          sortBy={sortBy}
          onSortByChange={setSortBy}
        />
        <InfiniteScroll<INormalMission>
          ViewComponent={ListCard[viewGridType]}
          callback={callback}
          data={normalMissions}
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

export default NormalMissionList;
