import { Chip, Collapse, Grid, TextField } from "@mui/material";
// import Pound from "~icons/mdi/pound";
import React, {
  Fragment,
  useCallback,
  useEffect,
  useReducer,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { useDebounce } from "use-debounce";
import { characterSelectReducer } from "../../stores/reducers";
import { IGameChara, IStampInfo } from "../../types.d";
import { useCachedData, useLocalStorage, useToggle } from "../../utils";
import GridView from "./GridView";
import InfiniteScroll from "../../components/helpers/InfiniteScroll";
import { useAssetI18n } from "../../utils/i18n";
import TypographyHeader from "../../components/styled/TypographyHeader";
import ContainerContent from "../../components/styled/ContainerContent";
import PaperContainer from "../../components/styled/PaperContainer";
import FilterRow from "../../components/filter/FilterRow";
import FilterToggleButton from "../../components/filter/FilterToggleButton";
import CharaIconFilterGroup from "../../components/filter/CharaIconFilterGroup";
import { SortTypeToggleGroup } from "../../components/filter/SortToggleBar";

import ColumnGrid from "../../components/styled/ColumnGrid";

const CHARACTER1_SELECTED_STORAGE_KEY = "stamp-list-filter-chara1";
const CHARACTER2_SELECTED_STORAGE_KEY = "stamp-list-filter-chara2";

const ListCard: React.FC<{ data?: IStampInfo }> = GridView;

const StampList: React.FC<unknown> = () => {
  const { t } = useTranslation();
  const { assetT } = useAssetI18n();

  const [stampsCache] = useCachedData<IStampInfo>("stamps");
  const [charas] = useCachedData<IGameChara>("gameCharacters");

  const [stamps, setStamps] = useState<IStampInfo[]>([]);
  const [filteredCache, setFilteredCache] = useState<IStampInfo[]>([]);
  const [filterOpen, toggleFilterOpen] = useToggle(false);
  const [sortType, setSortType] = useLocalStorage<string>(
    "stamp-list-update-sort",
    "desc"
  );
  const [sortBy /*, setSortBy*/] = useLocalStorage<string>(
    "stamp-list-filter-sort-by",
    "id"
  );
  const [character1Selected, dispatchCharacter1Selected] = useReducer(
    characterSelectReducer,
    JSON.parse(localStorage.getItem(CHARACTER1_SELECTED_STORAGE_KEY) || "[]")
  );
  const [character2Selected, dispatchCharacter2Selected] = useReducer(
    characterSelectReducer,
    JSON.parse(localStorage.getItem(CHARACTER2_SELECTED_STORAGE_KEY) || "[]")
  );

  const [page, setPage] = useState<number>(0);
  const [limit] = useState<number>(12);
  const [lastQueryFin, setLastQueryFin] = useState<boolean>(true);
  const [isReady, setIsReady] = useState<boolean>(false);
  const [stampType, setStampType] = useState("");
  const [searchText, setSearchText] = useState<string>("");
  const [debouncedSearchText] = useDebounce(searchText, 500);

  const getPaginatedStamps = useCallback(
    (page: number, limit: number) => {
      return filteredCache.slice(limit * (page - 1), limit * page);
    },
    [filteredCache]
  );

  const callback = useCallback(
    (
      entries: readonly IntersectionObserverEntry[],
      setHasMore: React.Dispatch<React.SetStateAction<boolean>>
    ) => {
      if (!isReady) return;
      if (
        entries[0].isIntersecting &&
        lastQueryFin &&
        filteredCache.length > page * limit
      ) {
        setPage((page) => page + 1);
        setLastQueryFin(false);
      } else if (filteredCache.length <= page * limit) {
        setHasMore(false);
      }
    },
    [filteredCache.length, isReady, lastQueryFin, limit, page]
  );

  useEffect(() => {
    document.title = t("title:stampList");
  }, [t]);

  useEffect(() => {
    if (stampsCache?.length) {
      let cache = [...stampsCache];
      if (character1Selected.length && character2Selected.length) {
        cache = cache.filter(
          (s) =>
            (character1Selected.includes(s.characterId1) &&
              s.characterId2 &&
              character2Selected.includes(s.characterId2)) ||
            (s.characterId2 &&
              character1Selected.includes(s.characterId2) &&
              character2Selected.includes(s.characterId1))
        );
      } else if (character1Selected.length) {
        cache = cache.filter(
          (s) =>
            character1Selected.includes(s.characterId1) ||
            (s.characterId2 && character1Selected.includes(s.characterId2))
        );
      } else if (character2Selected.length) {
        cache = cache.filter(
          (s) =>
            character2Selected.includes(s.characterId1) ||
            (s.characterId2 && character2Selected.includes(s.characterId2))
        );
      }
      if (stampType) {
        const compareTypes = [stampType];
        if (stampType === "text")
          compareTypes.push("cheerful_carnival_message");
        cache = cache.filter((s) => compareTypes.includes(s.stampType));
      }
      const searchLower = debouncedSearchText.trim().toLowerCase();
      if (searchLower) {
        cache = cache.filter((s) => {
          const originalName = s.name.toLowerCase();
          const translatedName = assetT(
            `stamp_name:${s.id}`,
            s.name
          ).toLowerCase();
          return (
            originalName.includes(searchLower) ||
            translatedName.includes(searchLower)
          );
        });
      }
      if (sortType === "desc") {
        cache = cache.sort((a, b) => b[sortBy as "id"] - a[sortBy as "id"]);
      } else if (sortType === "asc") {
        cache = cache.sort((a, b) => a[sortBy as "id"] - b[sortBy as "id"]);
      }
      setFilteredCache(cache);
      setStamps([]);
      setPage(0);
    }
  }, [
    character1Selected,
    character2Selected,
    sortBy,
    sortType,
    stampType,
    stampsCache,
    debouncedSearchText,
    assetT,
  ]);

  useEffect(() => {
    setStamps((stamps) => [...stamps, ...getPaginatedStamps(page, limit)]);
    setLastQueryFin(true);
  }, [page, limit, setLastQueryFin, getPaginatedStamps]);

  useEffect(() => {
    setIsReady(!!stampsCache?.length);
  }, [stampsCache?.length]);

  const handleChara1IconClick = useCallback(
    (chara: IGameChara) => {
      if (character1Selected.includes(chara.id)) {
        dispatchCharacter1Selected({
          type: "remove",
          payload: chara.id,
          storeName: CHARACTER1_SELECTED_STORAGE_KEY,
        });
      } else {
        dispatchCharacter1Selected({
          type: "add",
          payload: chara.id,
          storeName: CHARACTER1_SELECTED_STORAGE_KEY,
        });
      }
    },
    [character1Selected]
  );

  const handleChara2IconClick = useCallback(
    (chara: IGameChara) => {
      if (character2Selected.includes(chara.id)) {
        dispatchCharacter2Selected({
          type: "remove",
          payload: chara.id,
          storeName: CHARACTER2_SELECTED_STORAGE_KEY,
        });
      } else {
        dispatchCharacter2Selected({
          type: "add",
          payload: chara.id,
          storeName: CHARACTER2_SELECTED_STORAGE_KEY,
        });
      }
    },
    [character2Selected]
  );

  const handleUpdateSortType = useCallback(
    (_: React.MouseEvent<HTMLElement>, sort: string) => {
      if (!sort) return;
      setSortType(sort || "asc");
    },
    [setSortType]
  );

  // const handleUpdateSortBy = useCallback(
  //   (_, sort: string) => {
  //     if (!sort) return;
  //     setSortBy(sort || "id");
  //   },
  //   [setSortBy]
  // );

  return (
    <Fragment>
      <TypographyHeader>{t("common:stamp")}</TypographyHeader>
      <ContainerContent>
        <Grid
          container
          style={{ marginBottom: "0.5rem" }}
          sx={{
            justifyContent: "space-between",
          }}
        >
          <Grid>
            <Grid container spacing={1}>
              <Grid>
                <SortTypeToggleGroup
                  value={sortType}
                  onChange={handleUpdateSortType}
                />
              </Grid>
              {/* <Grid item>
                <ToggleButtonGroup
                  size="medium"
                  value={sortBy}
                  color="primary"
                  exclusive
                  onChange={handleUpdateSortBy}
                >
                  <ToggleButton value="id">
                    <Pound />
                  </ToggleButton>
                </ToggleButtonGroup>
              </Grid> */}
            </Grid>
          </Grid>
          <Grid>
            <FilterToggleButton
              withBadge={false}
              showSortIcon
              selected={filterOpen}
              onClick={() => toggleFilterOpen()}
            />
          </Grid>
        </Grid>
        <Collapse in={filterOpen}>
          <PaperContainer>
            <ColumnGrid container spacing={1}>
              <FilterRow label={<>{t("filter:character.caption")} 1</>}>
                <CharaIconFilterGroup
                  charas={charas}
                  selected={character1Selected}
                  onClick={handleChara1IconClick}
                />
              </FilterRow>
              <FilterRow label={<>{t("filter:character.caption")} 2</>}>
                <CharaIconFilterGroup
                  charas={charas}
                  selected={character2Selected}
                  onClick={handleChara2IconClick}
                />
              </FilterRow>
              <FilterRow label={t("filter:stampType.caption")}>
                <Grid container spacing={1}>
                  {["text", "illustration"].map((type) => (
                    <Grid key={"stamp-type-filter-" + type}>
                      <Chip
                        clickable
                        color={stampType === type ? "primary" : "default"}
                        label={t(`filter:stampType.${type}`)}
                        onClick={() => {
                          if (stampType === type) setStampType("");
                          else setStampType(type);
                        }}
                      />
                    </Grid>
                  ))}
                </Grid>
              </FilterRow>
              <FilterRow label={t("common:search")}>
                <TextField
                  size="small"
                  fullWidth
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  slotProps={{
                    htmlInput: { "aria-label": t("common:search") },
                  }}
                />
              </FilterRow>
            </ColumnGrid>
          </PaperContainer>
        </Collapse>
        <InfiniteScroll<IStampInfo>
          ViewComponent={ListCard}
          callback={callback}
          data={stamps}
          gridSize={{
            xs: 6,
            sm: 4,
            md: 3,
            lg: 2,
          }}
        />
      </ContainerContent>
    </Fragment>
  );
};

export default StampList;
