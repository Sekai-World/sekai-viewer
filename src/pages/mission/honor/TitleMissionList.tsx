import {
  Dialog,
  DialogContent,
  Divider,
  Grid,
  Typography,
} from "@mui/material";
import React, {
  useState,
  useEffect,
  Fragment,
  useReducer,
  useCallback,
} from "react";
import { useTranslation } from "react-i18next";
import { missionTypeReducer } from "../../../stores/reducers";
import {
  IHonorGroup,
  IHonorInfo,
  IHonorMission,
  IResourceBoxInfo,
} from "../../../types.d";
import { useCachedData, useLocalStorage, useToggle } from "../../../utils";
import { ContentTrans } from "../../../components/helpers/ContentTrans";
import DegreeImage from "../../../components/widgets/DegreeImage";
import InfiniteScroll from "../../../components/helpers/InfiniteScroll";
import GridView from "./GridView";
import TypographyHeader from "../../../components/styled/TypographyHeader";
import ContainerContent from "../../../components/styled/ContainerContent";
import MissionFilterPanel from "../../../components/filter/MissionFilterPanel";
import {
  DetailContentTransRow,
  DetailDescriptionRow,
  DetailRow,
  HonorLevelRows,
} from "../../honor/HonorDetailDialog";

type ViewGridType = "grid" | "agenda" | "comfy";

const ListCard: { [key: string]: React.FC<{ data?: IHonorMission }> } = {
  grid: GridView,
};

function getPaginatedHonorMissions(
  events: IHonorMission[],
  page: number,
  limit: number
) {
  return events.slice(limit * (page - 1), limit * page);
}

const DetailDialog: React.FC<{
  resourceBoxId: number;
  open: boolean;
  onClose: (event: unknown, reason: "backdropClick" | "escapeKeyDown") => void;
  missionData?: IHonorMission;
}> = ({ resourceBoxId, open, onClose, missionData }) => {
  const { t } = useTranslation();

  const [resourceBoxes] = useCachedData<IResourceBoxInfo>("resourceBoxes");
  const [honors] = useCachedData<IHonorInfo>("honors");
  const [honorGroups] = useCachedData<IHonorGroup>("honorGroups");

  const [honor, setHonor] = useState<IHonorInfo>();
  const [honorGroup, setHonorGroup] = useState<IHonorGroup>();

  useEffect(() => {
    if (resourceBoxes && honors && honorGroups && resourceBoxId) {
      const honor = honors.find(
        (honor) =>
          honor.id ===
          resourceBoxes
            .find(
              (resBox) =>
                resBox.resourceBoxPurpose === "mission_reward" &&
                resBox.id === resourceBoxId
            )!
            .details.find((detail) => detail.resourceType === "honor")!
            .resourceId
      )!;
      const honorGroup = honorGroups.find((hg) => hg.id === honor.groupId)!;
      setHonor(honor);
      setHonorGroup(honorGroup);
    }
  }, [honors, resourceBoxes, resourceBoxId, honorGroups]);

  return honor && honorGroup && missionData ? (
    <Dialog open={open} onClose={onClose} fullWidth>
      <DialogContent>
        <Grid container spacing={2}>
          <Grid
            container
            sx={{
              justifyContent: "center",
            }}
          >
            <DegreeImage resourceBoxId={resourceBoxId} type="mission_reward" />
          </Grid>
        </Grid>
        <DetailRow label={t("common:id")}>
          <Typography>{honor.id}</Typography>
        </DetailRow>
        <Divider style={{ margin: "1% 0" }} />
        <DetailContentTransRow
          label={t("common:title")}
          contentKey={`honor_name:${honor.name}`}
          original={honor.name}
        />
        <Divider style={{ margin: "1% 0" }} />
        <DetailDescriptionRow label={t("common:description")}>
          <ContentTrans
            contentKey={`honor_mission:${missionData.id}`}
            original={missionData.sentence}
            originalProps={{
              align: "right",
            }}
            translatedProps={{
              align: "right",
            }}
          />
        </DetailDescriptionRow>
        <Divider style={{ margin: "1% 0" }} />
        <DetailRow label={t("mission:type.caption")}>
          <Typography>
            {t(`mission:type.${missionData.honorMissionType}`)}
          </Typography>
        </DetailRow>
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
          <Grid size={3}>
            <Typography variant="subtitle1" style={{ fontWeight: 600 }}>
              {t("mission:requirement")}
            </Typography>
          </Grid>
          <Grid size={8}>
            <Typography align="right">{missionData.requirement}</Typography>
          </Grid>
        </Grid>
        <Divider style={{ margin: "1% 0" }} />
        <DetailContentTransRow
          label={t("honor:honor_group")}
          contentKey={`honorGroup_name:${honorGroup.id}`}
          original={honorGroup.name}
        />
        <Divider style={{ margin: "1% 0" }} />
        <DetailRow label={t("common:rarity")}>
          <Typography>{t(`honor:rarity.${honor.honorRarity}`)}</Typography>
        </DetailRow>
        <Divider style={{ margin: "1% 0" }} />
        {honor.levels.map((level) => (
          <Fragment key={level.honorId}>
            <HonorLevelRows level={level} />
            <Divider style={{ margin: "1% 0" }} />
          </Fragment>
        ))}
      </DialogContent>
    </Dialog>
  ) : null;
};

const TitleMissionList: React.FC<unknown> = () => {
  const { t } = useTranslation();

  const [honorMissionsCache] = useCachedData<IHonorMission>("honorMissions");

  const [honorMissions, setHonorMissions] = useState<IHonorMission[]>([]);
  const [open, setOpen] = useState<boolean>(false);
  const [resourceBoxId, setResourceBoxId] = useState<number>(0);
  const [honorMission, setHonorMission] = useState<IHonorMission>();

  const [viewGridType] = useState<ViewGridType>("grid");
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(12);
  const [lastQueryFin, setLastQueryFin] = useState<boolean>(true);
  const [isReady, setIsReady] = useState<boolean>(false);
  const [filterOpen, toggleFilterOpen] = useToggle(false);
  const [missionTypeSelected, dispatchMissionTypeSelected] = useReducer(
    missionTypeReducer,
    JSON.parse(localStorage.getItem("mission-honor-list-filter-type") || "[]")
  );
  const [sortedCache, setSortedCache] = useState<IHonorMission[]>([]);

  const [sortType, setSortType] = useLocalStorage<string>(
    "mission-honor-list-filter-sort-type",
    "asc"
  );
  const [sortBy, setSortBy] = useLocalStorage<string>(
    "mission-honor-list-filter-sort-by",
    "id"
  );

  useEffect(() => {
    document.title = t("title:honorList");
  }, [t]);

  useEffect(() => {
    if (honorMissionsCache?.length) {
      let result = [...honorMissionsCache];
      // do filter
      if (missionTypeSelected.length) {
        result = result.filter((c) =>
          missionTypeSelected.some((mt) => c.honorMissionType.includes(mt))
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
      setHonorMissions([]);
      setPage(0);
    }
  }, [honorMissionsCache, missionTypeSelected, sortBy, sortType]);

  useEffect(() => {
    setHonorMissions((events) => [
      ...events,
      ...getPaginatedHonorMissions(sortedCache, page, limit),
    ]);
    setLastQueryFin(true);
  }, [page, limit, setLastQueryFin, sortedCache]);

  useEffect(() => {
    setIsReady(!!honorMissionsCache?.length);
  }, [honorMissionsCache?.length]);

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
        {t("common:mission.main")} - {t("common:mission.honor")}
      </TypographyHeader>
      <ContainerContent>
        <MissionFilterPanel
          filterOpen={filterOpen}
          onToggleFilterOpen={() => toggleFilterOpen()}
          missionTypes={[
            "clear_live",
            "player_rank",
            "character_rank",
            "unit_rank",
            "collect",
            "duplicate_card",
            "area_item",
            "login",
            "master",
            "multi_live",
            "action_set",
            "read_story",
            "virtual_live",
            "friend",
          ]}
          missionTypeSelected={missionTypeSelected}
          dispatchMissionTypeSelected={dispatchMissionTypeSelected}
          storeName="mission-honor-list-filter-type"
          sortType={sortType}
          onSortTypeChange={setSortType}
          sortBy={sortBy}
          onSortByChange={setSortBy}
        />
        <InfiniteScroll<IHonorMission>
          ViewComponent={ListCard[viewGridType]}
          callback={callback}
          data={honorMissions}
          gridSize={
            (
              {
                grid: {
                  xs: 12,
                  sm: 6,
                  md: 4,
                  lg: 3,
                  xl: 2,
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
          onComponentClick={(data) => {
            setHonorMission(data);
            setResourceBoxId(data.rewards[0].resourceBoxId);
            setOpen(true);
          }}
        />
      </ContainerContent>
      <DetailDialog
        missionData={honorMission}
        resourceBoxId={resourceBoxId}
        open={open}
        onClose={() => setOpen(false)}
      />
    </Fragment>
  );
};

export default TitleMissionList;
