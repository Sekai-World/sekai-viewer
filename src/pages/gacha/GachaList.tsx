import React, { Fragment, useCallback, useEffect, useState } from "react";
import { useCachedData, useLocalStorage, useToggle } from "../../utils";
import InfiniteScroll from "../../components/helpers/InfiniteScroll";

import { useTranslation } from "react-i18next";
import { IGachaInfo } from "../../types.d";
import GridView from "./GridView";
import { Collapse } from "@mui/material";
import { useRootStore } from "../../stores/root";
import { observer } from "mobx-react-lite";
import TypographyHeader from "../../components/styled/TypographyHeader";
import ContainerContent from "../../components/styled/ContainerContent";
import PaperContainer from "../../components/styled/PaperContainer";
import FilterRow from "../../components/filter/FilterRow";
import FilterSearchField from "../../components/filter/FilterSearchField";
import SortToggleBar from "../../components/filter/SortToggleBar";
import { useDebounce } from "use-debounce";

import ColumnGrid from "../../components/styled/ColumnGrid";

type GachaSortType = "asc" | "desc";
type GachaSortBy = "id" | "startAt";

function getPaginatedGachas(gachas: IGachaInfo[], page: number, limit: number) {
  return gachas.slice(limit * (page - 1), limit * page);
}

const ListCard: React.FC<{ data?: IGachaInfo }> = GridView;

const GachaList: React.FC<unknown> = observer(() => {
  const { t } = useTranslation();
  const {
    settings: { isShowSpoiler },
    region,
  } = useRootStore();

  const [gachas, setGachas] = useState<IGachaInfo[]>([]);
  const [gachasCache] = useCachedData<IGachaInfo>("gachas");

  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(12);
  const [lastQueryFin, setLastQueryFin] = useState<boolean>(true);
  const [isReady, setIsReady] = useState<boolean>(false);
  const [sortType, setSortType] = useLocalStorage<GachaSortType>(
    "gacha-list-update-sort",
    "desc"
  );
  const [sortBy, setSortBy] = useLocalStorage<GachaSortBy>(
    "gacha-list-filter-sort-by",
    "startAt"
  );
  const [sortedCache, setSortedCache] = useState<IGachaInfo[]>([]);
  const [filterOpened, toggleFilterOpened] = useToggle(false);
  const [searchTitle, setSearchTitle] = useState<string>("");
  const [debouncedSearchTitle] = useDebounce(searchTitle, 500);

  useEffect(() => {
    document.title = t("title:gachaList");
  }, [t]);

  useEffect(() => {
    setGachas((gachas) => [
      ...gachas,
      ...getPaginatedGachas(sortedCache, page, limit),
    ]);
    setLastQueryFin(true);
  }, [page, limit, setLastQueryFin, sortedCache]);

  useEffect(() => {
    if (!gachasCache?.length) return;
    let sortedCache = [...gachasCache];
    if (region === "en") {
      // only show gacha after release (2021/12/7)
      sortedCache = sortedCache.filter((g) => g.endAt > 1638914400000);
    }
    if (!isShowSpoiler) {
      sortedCache = sortedCache.filter(
        (g) => g.startAt <= new Date().getTime()
      );
    }
    if (sortType === "desc") {
      sortedCache = sortedCache.sort(
        (a, b) => b[sortBy as "startAt"] - a[sortBy as "startAt"]
      );
    } else if (sortType === "asc") {
      sortedCache = sortedCache.sort(
        (a, b) => a[sortBy as "startAt"] - b[sortBy as "startAt"]
      );
    }
    if (debouncedSearchTitle) {
      sortedCache = sortedCache.filter((g) =>
        g.name.toLowerCase().includes(debouncedSearchTitle.toLowerCase())
      );
    }
    setSortedCache(sortedCache);
    setGachas([]);
    setPage(0);
  }, [
    debouncedSearchTitle,
    gachasCache,
    isShowSpoiler,
    region,
    sortBy,
    sortType,
  ]);

  useEffect(() => {
    setIsReady(!!gachasCache?.length);
  }, [gachasCache?.length]);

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
      <TypographyHeader>{t("common:gacha")}</TypographyHeader>
      <ContainerContent>
        <SortToggleBar
          sortType={sortType}
          onSortTypeChange={setSortType}
          sortBy={sortBy}
          onSortByChange={setSortBy}
          sortGroupStyle={{ marginBottom: "0.5rem" }}
          filterOpened={filterOpened}
          onFilterToggle={() => toggleFilterOpened()}
          filterBadgeInvisible={!searchTitle}
        />
        <Collapse in={filterOpened}>
          <PaperContainer>
            <ColumnGrid container spacing={2}>
              <FilterRow label={t("common:title")}>
                <FilterSearchField
                  value={searchTitle}
                  onChange={setSearchTitle}
                />
              </FilterRow>
            </ColumnGrid>
          </PaperContainer>
        </Collapse>
        <InfiniteScroll<IGachaInfo>
          ViewComponent={ListCard}
          callback={callback}
          data={gachas}
          gridSize={{
            xs: 12,
            sm: 6,
            md: 4,
            lg: 3,
          }}
        />
      </ContainerContent>
    </Fragment>
  );
});

export default GachaList;
