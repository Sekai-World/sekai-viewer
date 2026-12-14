import { Chip, Collapse, Grid } from "@mui/material";
import React, {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { IHonorGroup, IHonorInfo } from "../../types.d";
import { useCachedData, useLocalStorage, useToggle } from "../../utils";
import InfiniteScroll from "../../components/helpers/InfiniteScroll";
import GridView from "./GridView";
import DetailDialog from "./HonorDetailDialog";
import TypographyHeader from "../../components/styled/TypographyHeader";
import ContainerContent from "../../components/styled/ContainerContent";
import PaperContainer from "../../components/styled/PaperContainer";
import FilterRow from "../../components/filter/FilterRow";
import FilterToggleButton from "../../components/filter/FilterToggleButton";
import HonorCommonFilterRows from "../../components/filter/HonorCommonFilterRows";
import { useDebounce } from "use-debounce";

import ColumnGrid from "../../components/styled/ColumnGrid";

type ViewGridType = "grid";

const ListCard: { [key: string]: React.FC<{ data?: IHonorInfo }> } = {
  grid: GridView,
};

function getPaginatedHonors(honors: IHonorInfo[], page: number, limit: number) {
  return honors.slice(limit * (page - 1), limit * page);
}

const HonorList = () => {
  const { t } = useTranslation();

  const [honorsCache] = useCachedData<IHonorInfo>("honors");
  const [honorGroups] = useCachedData<IHonorGroup>("honorGroups");

  const [honors, setHonors] = useState<IHonorInfo[]>([]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedHonor, setSelectedHonor] = useState<IHonorInfo>();
  const [isHonorGroupOnce, setIsHonorGroupOnce] = useState(false);

  const [viewGridType] = useState<ViewGridType>("grid");
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(12);
  const [lastQueryFin, setLastQueryFin] = useState<boolean>(true);
  const [isReady, setIsReady] = useState<boolean>(false);
  const [filterOpen, toggleFilterOpen] = useToggle(false);
  const [honorType, setHonorType] = useLocalStorage(
    "honor-list-filter-type",
    ""
  );
  const [searchTitle, setSearchTitle] = useState<string>("");
  const [debouncedSearchTitle] = useDebounce(searchTitle, 500);
  const [filteredCache, setFilteredCache] = useState<IHonorInfo[]>([]);

  const [sortType, setSortType] = useLocalStorage<string>(
    "honor-list-filter-sort-type",
    "asc"
  );
  const [sortBy, setSortBy] = useLocalStorage<string>(
    "honor-list-filter-sort-by",
    "id"
  );

  useLayoutEffect(() => {
    document.title = t("title:honorList");
  }, [t]);

  useEffect(() => {
    if (honorGroups?.length && honorsCache?.length) {
      let result = [...honorsCache];
      // do filter
      if (honorType) {
        const validGroupIds = honorGroups
          .filter((hg) => hg.honorType === honorType)
          .map((hg) => hg.id);
        result = result.filter((c) => validGroupIds.includes(c.groupId));
      }
      if (debouncedSearchTitle) {
        result = result.filter((e) =>
          e.name.toLowerCase().includes(debouncedSearchTitle.toLowerCase())
        );
      }
      if (isHonorGroupOnce) {
        const groupIds = Array.from(
          new Set(result.map((elem) => elem.groupId))
        );
        result = groupIds.map((id) =>
          result.find((elem) => elem.groupId === id)!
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
      setFilteredCache(result);
      setHonors([]);
      setPage(0);
    }
  }, [
    debouncedSearchTitle,
    honorGroups,
    honorType,
    honorsCache,
    isHonorGroupOnce,
    sortBy,
    sortType,
  ]);

  useLayoutEffect(() => {
    setHonors((honors) => [
      ...honors,
      ...getPaginatedHonors(filteredCache, page, limit),
    ]);
    setLastQueryFin(true);
  }, [page, limit, setLastQueryFin, filteredCache]);

  useLayoutEffect(() => {
    setIsReady(!!honorsCache?.length && !!honorGroups?.length);
  }, [honorsCache?.length, honorGroups?.length]);

  const callback = useCallback(
    (
      entries: readonly IntersectionObserverEntry[],
      setHasMore: React.Dispatch<React.SetStateAction<boolean>>
    ) => {
      if (!isReady) return;
      if (
        entries[0].isIntersecting &&
        lastQueryFin &&
        (!filteredCache.length || filteredCache.length > page * limit)
      ) {
        setLastQueryFin(false);
        setPage((page) => page + 1);
      } else if (filteredCache.length && filteredCache.length <= page * limit) {
        setHasMore(false);
      }
    },
    [filteredCache.length, isReady, lastQueryFin, limit, page]
  );

  return isReady && honorGroups && honorGroups.length ? (
    <Fragment>
      <TypographyHeader>{t("honor:page_title")}</TypographyHeader>
      <ContainerContent>
        <Grid
          container
          style={{ marginBottom: "0.5rem" }}
          sx={{
            justifyContent: "flex-end",
          }}
        >
          <FilterToggleButton
            showSortIcon
            badgeInvisible={!honorType || !searchTitle}
            selected={filterOpen}
            onClick={() => toggleFilterOpen()}
          />
        </Grid>
        <Collapse in={filterOpen}>
          <PaperContainer>
            <ColumnGrid container spacing={1}>
              <FilterRow
                label={t("filter:honorType.caption")}
                labelMd={2}
                contentMd={10}
              >
                <Grid container spacing={1}>
                  <Grid>
                    <Chip
                      clickable
                      color={honorType === "" ? "primary" : "default"}
                      label={t("filter:not_set")}
                      onClick={() => {
                        setHonorType("");
                      }}
                    />
                  </Grid>
                  {Array.from(
                    new Set(honorGroups.map((hg) => hg.honorType))
                  ).map((hg) => (
                    <Grid key={hg}>
                      <Chip
                        clickable
                        color={honorType === hg ? "primary" : "default"}
                        label={t(`honor:type.${hg}`)}
                        onClick={() => {
                          honorType === hg
                            ? setHonorType("")
                            : setHonorType(hg);
                        }}
                      />
                    </Grid>
                  ))}
                </Grid>
              </FilterRow>
              <HonorCommonFilterRows
                sortType={sortType}
                onSortTypeChange={setSortType}
                sortBy={sortBy}
                onSortByChange={setSortBy}
                searchTitle={searchTitle}
                onSearchTitleChange={setSearchTitle}
                isHonorGroupOnce={isHonorGroupOnce}
                onHonorGroupOnceToggle={() =>
                  setIsHonorGroupOnce((state) => !state)
                }
              />
            </ColumnGrid>
          </PaperContainer>
        </Collapse>
        <InfiniteScroll<IHonorInfo>
          ViewComponent={ListCard[viewGridType]}
          data={honors}
          callback={callback}
          gridSize={
            (
              {
                grid: {
                  xs: 12,
                  sm: 6,
                  md: 4,
                  lg: 3,
                },
              } as const
            )[viewGridType]
          }
          onComponentClick={(data) => {
            setSelectedHonor(data);
            setIsDialogOpen(true);
          }}
        />
      </ContainerContent>
      <DetailDialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        data={selectedHonor}
      />
    </Fragment>
  ) : (
    <div>Loading...</div>
  );
};

export default HonorList;
