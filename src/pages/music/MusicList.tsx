import {
  Grid,
  Collapse,
  FormControl,
  Chip,
  Avatar,
  Autocomplete,
  TextField,
} from "@mui/material";
import React, {
  Fragment,
  useCallback,
  useEffect,
  useReducer,
  useState,
} from "react";
import {
  useCachedData,
  useLocalStorage,
  useMusicTagName,
  useToggle,
  useMusics,
} from "../../utils";
import InfiniteScroll from "../../components/helpers/InfiniteScroll";

import { useTranslation } from "react-i18next";
import GridView from "./GridView";
import AgendaView from "./AgendaView";
import {
  IMusicDifficultyInfo,
  IMusicInfo,
  IMusicTagInfo,
  IMusicVocalInfo,
  IOutCharaProfile,
} from "../../types.d";
import {
  attrSelectReducer,
  characterSelectReducer,
} from "../../stores/reducers";
import { charaIcons, UnitLogoMiniMap } from "../../utils/resources";
import { useCharaName } from "../../utils/i18n";
import { observer } from "mobx-react-lite";
import { useRootStore } from "../../stores/root";
import TypographyHeader from "../../components/styled/TypographyHeader";
import ContainerContent from "../../components/styled/ContainerContent";
import PaperContainer from "../../components/styled/PaperContainer";
import FilterRow from "../../components/filter/FilterRow";
import FilterIconButton from "../../components/filter/FilterIconButton";
import FilterToggleButton from "../../components/filter/FilterToggleButton";
import FilterSearchField from "../../components/filter/FilterSearchField";
import FilterButtonsRow from "../../components/filter/FilterButtonsRow";
import SortSelects from "../../components/filter/SortSelects";
import ToggleChipGroup from "../../components/filter/ToggleChipGroup";
import ViewTypeToggleGroup from "../../components/filter/ViewTypeToggleGroup";

import ColumnGrid from "../../components/styled/ColumnGrid";

type ViewGridType = "grid" | "agenda" | "comfy";

function getPaginatedMusics(musics: IMusicInfo[], page: number, limit: number) {
  return musics.slice(limit * (page - 1), limit * page);
}

const ListCard: { [key: string]: React.FC<{ data?: IMusicInfo }> } = {
  agenda: AgendaView,
  grid: GridView,
};

/** Filter row picking one composer, arranger or lyricist. */
const AutocompleteFilterRow: React.FC<{
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: string[];
}> = ({ label, value, onChange, options }) => (
  <FilterRow label={label}>
    <Grid container spacing={1}>
      <Grid>
        <FormControl size="small">
          <Autocomplete
            value={value}
            onChange={(e, newVal) => {
              onChange(newVal || "");
            }}
            disablePortal
            options={options}
            renderInput={(params) => <TextField {...params} size="small" />}
            sx={{ minWidth: "200px" }}
          />
        </FormControl>
      </Grid>
    </Grid>
  </FilterRow>
);

const MusicList: React.FC<unknown> = observer(() => {
  const { t } = useTranslation();
  const {
    settings: { contentTransMode, isShowSpoiler },
  } = useRootStore();
  const musicTagToName = useMusicTagName(contentTransMode);
  const getCharaName = useCharaName();

  const [musicsCache] = useMusics();
  const [musicTags] = useCachedData<IMusicTagInfo>("musicTags");
  const [musicVocals] = useCachedData<IMusicVocalInfo>("musicVocals");
  const [outCharas] = useCachedData<IOutCharaProfile>("outsideCharacters");
  const [musicDiffis] =
    useCachedData<IMusicDifficultyInfo>("musicDifficulties");

  const [musics, setMusics] = useState<IMusicInfo[]>([]);
  const [sortedCache, setSortedCache] = useState<IMusicInfo[]>([]);
  const [viewGridType, setViewGridType] = useLocalStorage<ViewGridType>(
    "music-list-grid-view-type",
    "grid",
    false
  );
  const [page, setPage] = useState<number>(0);
  const [limit] = useState<number>(12);
  // const [, totalMusicsRef, setTotalMusics] = useState<number>(0);
  const [lastQueryFin, setLastQueryFin] = useState<boolean>(true);
  const [isReady, setIsReady] = useState<boolean>(false);
  const [filterOpened, toggleFilterOpened] = useToggle(false);
  const [sortType, setSortType] = useLocalStorage<string>(
    "music-list-filter-sort-type",
    "desc"
  );
  const [sortBy, setSortBy] = useLocalStorage<string>(
    "music-list-filter-sort-by",
    "publishedAt"
  );
  const [musicTag, setMusicTag] = useLocalStorage<string>(
    "music-list-filter-tag",
    "all"
  );
  const [composer, setComposer] = useLocalStorage<string>(
    "music-list-filter-composer",
    ""
  );
  const [musicMVTypes, dispatchMusicMVTypes] = useReducer(
    attrSelectReducer,
    JSON.parse(localStorage.getItem("music-list-filter-mv-types") || "[]")
  );
  const [arranger, setArranger] = useLocalStorage<string>(
    "music-list-filter-arranger",
    ""
  );
  const [lyricist, setLyricist] = useLocalStorage<string>(
    "music-list-filter-lyricist",
    ""
  );
  const [characterSelected, dispatchCharacterSelected] = useReducer(
    characterSelectReducer,
    JSON.parse(localStorage.getItem("music-list-filter-charas") || "[]")
  );
  const [outsideCharacterSelected, dispatchOutsideCharacterSelected] =
    useReducer(
      characterSelectReducer,
      JSON.parse(
        localStorage.getItem("music-list-filter-outside-charas") || "[]"
      )
    );
  const [searchTitle, setSearchTitle] = useState("");

  useEffect(() => {
    document.title = t("title:musicList");
  }, [t]);

  useEffect(() => {
    setIsReady(
      !!musicsCache?.length &&
        !!musicTags?.length &&
        !!musicVocals?.length &&
        !!musicDiffis?.length
    );
  }, [
    musicDiffis?.length,
    musicTags?.length,
    musicVocals?.length,
    musicsCache?.length,
  ]);

  const doFilter = useCallback(() => {
    if (musicsCache && musicTags && musicVocals && musicDiffis) {
      const result = musicsCache.filter((m) => {
        if (!isShowSpoiler && m.publishedAt > new Date().getTime()) {
          return false;
        }
        if (
          musicTag &&
          !musicTags.some(
            (mt) => mt.musicId === m.id && musicTag === mt.musicTag
          )
        ) {
          return false;
        }
        if (
          musicMVTypes.length &&
          !musicMVTypes.every((type) =>
            (m.categories ?? [])
              .map((cat) =>
                typeof cat === "string" ? cat : cat.musicCategoryName
              )
              .includes(type)
          )
        ) {
          return false;
        }
        const hasSelectedCharacters =
          characterSelected.length > 0 || outsideCharacterSelected.length > 0;

        if (
          hasSelectedCharacters &&
          !musicVocals.some((mv) => {
            const gameCharacterIds = mv.characters
              .filter((c) => c.characterType === "game_character")
              .map((c) => c.characterId);

            const outsideCharacterIds = mv.characters
              .filter((c) => c.characterType === "outside_character")
              .map((c) => c.characterId);

            const allGameCharactersMatch = characterSelected.every((chara) =>
              gameCharacterIds.includes(chara)
            );

            const allOutsideCharactersMatch = outsideCharacterSelected.every(
              (chara) => outsideCharacterIds.includes(chara)
            );

            return (
              mv.musicId === m.id &&
              allGameCharactersMatch &&
              allOutsideCharactersMatch
            );
          })
        ) {
          return false;
        }
        if (composer && m.composer !== composer) {
          return false;
        }
        if (arranger && m.arranger !== arranger) {
          return false;
        }
        if (lyricist && m.lyricist !== lyricist) {
          return false;
        }
        if (
          searchTitle &&
          !m.title.toLowerCase().includes(searchTitle.toLowerCase())
        ) {
          return false;
        }
        return true;
      });

      // sort musics cache
      result.sort((a, b) => {
        let compare = 0;
        switch (sortBy) {
          case "id":
          case "publishedAt":
            compare = a[sortBy] - b[sortBy];
            break;
          case "master":
          case "expert":
          case "append":
            const levelA =
              musicDiffis.find(
                (md) => md.musicId === a.id && md.musicDifficulty === sortBy
              )?.playLevel || -1;
            const levelB =
              musicDiffis.find(
                (md) => md.musicId === b.id && md.musicDifficulty === sortBy
              )?.playLevel || -1;
            compare = levelA - levelB;
            break;
        }
        return sortType === "asc" ? compare : -compare;
      });

      setSortedCache(result);
      setMusics([]);
      setPage(0);
    }
  }, [
    arranger,
    characterSelected,
    composer,
    isShowSpoiler,
    lyricist,
    musicDiffis,
    musicMVTypes,
    musicTag,
    musicTags,
    musicVocals,
    musicsCache,
    outsideCharacterSelected,
    searchTitle,
    sortBy,
    sortType,
  ]);

  useEffect(() => {
    if (isReady) doFilter();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReady]);

  useEffect(() => {
    if (sortedCache.length) {
      setMusics((musics) => [
        ...musics,
        ...getPaginatedMusics(sortedCache, page, limit),
      ]);
      setLastQueryFin(true);
    }
  }, [page, limit, setLastQueryFin, sortedCache]);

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

  const resetFilter = useCallback(() => {
    setMusicTag("all");
    dispatchMusicMVTypes({
      payload: "",
      storeName: "music-list-filter-mv-types",
      type: "reset",
    });
    setArranger("");
    setComposer("");
    setLyricist("");
    setSearchTitle("");
    dispatchCharacterSelected({
      payload: 0,
      storeName: "music-list-filter-charas",
      type: "reset",
    });
    dispatchOutsideCharacterSelected({
      payload: 0,
      storeName: "music-list-filter-outside-charas",
      type: "reset",
    });
    setSortBy("publishedAt");
    setSortType("desc");
  }, [
    setArranger,
    setComposer,
    setLyricist,
    setMusicTag,
    setSortBy,
    setSortType,
  ]);

  const handleTagFilterClick = useCallback(
    (tag: string) => {
      if (musicTag === tag) setMusicTag("all");
      else setMusicTag(tag);
    },
    [musicTag, setMusicTag]
  );

  const handleCharaFilterClick = useCallback(
    (idx: number) => {
      if (characterSelected.includes(idx + 1)) {
        dispatchCharacterSelected({
          payload: idx + 1,
          storeName: "music-list-filter-charas",
          type: "remove",
        });
      } else {
        dispatchCharacterSelected({
          payload: idx + 1,
          storeName: "music-list-filter-charas",
          type: "add",
        });
      }
    },
    [characterSelected]
  );

  const isFilterEmpty =
    musicTag === "all" &&
    !musicMVTypes.length &&
    !characterSelected.length &&
    !outsideCharacterSelected.length &&
    !composer &&
    !arranger &&
    !lyricist &&
    !searchTitle;

  return (
    <Fragment>
      <TypographyHeader>{t("common:music")}</TypographyHeader>
      <ContainerContent>
        <Grid
          container
          style={{ marginBottom: "0.5rem" }}
          sx={{
            justifyContent: "space-between",
          }}
        >
          <Grid>
            <ViewTypeToggleGroup
              value={viewGridType}
              types={["grid", "agenda"]}
              onChange={(_, gridType) => {
                setViewGridType((gridType || "grid") as "grid");
              }}
            />
          </Grid>
          <Grid>
            <FilterToggleButton
              showSortIcon
              badgeInvisible={isFilterEmpty}
              selected={filterOpened}
              onClick={() => toggleFilterOpened()}
            />
          </Grid>
        </Grid>
        <Collapse in={filterOpened}>
          <PaperContainer>
            <ColumnGrid container spacing={2}>
              <FilterRow label={t("filter:music_tag.caption")}>
                <Grid
                  container
                  spacing={1}
                  sx={{
                    alignItems: "center",
                  }}
                >
                  {[
                    "all",
                    "vocaloid",
                    "theme_park",
                    "street",
                    "idol",
                    "school_refusal",
                    "light_music_club",
                    "other",
                  ].map((tag) => (
                    <Grid key={tag}>
                      {Object.hasOwn(UnitLogoMiniMap, tag) ? (
                        <FilterIconButton
                          title={musicTagToName[tag as "all"]}
                          alt={musicTagToName[tag as "all"]}
                          src={UnitLogoMiniMap[tag as "idol"]}
                          selected={musicTag === tag}
                          onClick={() => handleTagFilterClick(tag)}
                        />
                      ) : (
                        <Chip
                          clickable
                          color={musicTag === tag ? "primary" : "default"}
                          label={musicTagToName[tag as "all"]}
                          onClick={() => handleTagFilterClick(tag)}
                        />
                      )}
                    </Grid>
                  ))}
                </Grid>
              </FilterRow>
              <FilterRow label={t("filter:music_mv.caption")}>
                <ToggleChipGroup
                  options={["mv", "mv_2d", "original", "image"]}
                  selected={musicMVTypes}
                  dispatch={dispatchMusicMVTypes}
                  storeName="music-list-filter-mv-types"
                  getKey={(cat) => cat}
                  getLabel={(cat) => t(`music:categoryType.${cat}`)}
                />
              </FilterRow>
              <FilterRow
                label={t("filter:character.caption")}
                alignCenter={false}
                labelSx={{ paddingTop: "0.5em" }}
              >
                <Grid
                  container
                  spacing={1}
                  sx={{
                    alignItems: "center",
                  }}
                >
                  {Array.from({ length: 26 }).map((_, idx) => (
                    <Grid key={"chara-filter-" + idx}>
                      {charaIcons[`CharaIcon${idx + 1}` as "CharaIcon1"] ? (
                        <FilterIconButton
                          title={getCharaName(idx + 1)}
                          alt={getCharaName(idx + 1)}
                          src={
                            charaIcons[`CharaIcon${idx + 1}` as "CharaIcon1"]
                          }
                          selected={characterSelected.includes(idx + 1)}
                          onClick={() => handleCharaFilterClick(idx)}
                        />
                      ) : (
                        <Chip
                          clickable
                          color={
                            characterSelected.includes(idx + 1)
                              ? "primary"
                              : "default"
                          }
                          avatar={
                            <Avatar
                              alt={getCharaName(idx + 1)}
                              src={
                                charaIcons[
                                  `CharaIcon${idx + 1}` as "CharaIcon1"
                                ]
                              }
                            />
                          }
                          label={getCharaName(idx + 1)}
                          onClick={() => handleCharaFilterClick(idx)}
                        />
                      )}
                    </Grid>
                  ))}
                  {outCharas &&
                    outCharas.map((outChara, idx) => (
                      <Grid key={"outside-chara-filter-" + idx}>
                        <Chip
                          clickable
                          color={
                            outsideCharacterSelected.includes(outChara.id)
                              ? "primary"
                              : "default"
                          }
                          label={outChara.name}
                          onClick={() => {
                            if (
                              outsideCharacterSelected.includes(outChara.id)
                            ) {
                              dispatchOutsideCharacterSelected({
                                payload: outChara.id,
                                storeName: "music-list-filter-outside-charas",
                                type: "remove",
                              });
                            } else {
                              dispatchOutsideCharacterSelected({
                                payload: outChara.id,
                                storeName: "music-list-filter-outside-charas",
                                type: "add",
                              });
                            }
                          }}
                        />
                      </Grid>
                    ))}
                </Grid>
              </FilterRow>
              <AutocompleteFilterRow
                label={t("music:composer")}
                value={composer}
                onChange={setComposer}
                options={Array.from(
                  new Set((musicsCache ?? []).map((m) => m.composer))
                ).sort((a, b) => a.localeCompare(b))}
              />
              <AutocompleteFilterRow
                label={t("music:arranger")}
                value={arranger}
                onChange={setArranger}
                options={Array.from(
                  new Set((musicsCache ?? []).map((m) => m.arranger))
                ).sort((a, b) => a.localeCompare(b))}
              />
              <AutocompleteFilterRow
                label={t("music:lyricist")}
                value={lyricist}
                onChange={setLyricist}
                options={Array.from(
                  new Set((musicsCache ?? []).map((m) => m.lyricist))
                ).sort((a, b) => a.localeCompare(b))}
              />
              <FilterRow label={t("common:title")}>
                <FilterSearchField
                  value={searchTitle}
                  onChange={setSearchTitle}
                />
              </FilterRow>
              <FilterRow label={t("filter:sort.caption")}>
                <SortSelects
                  size="small"
                  sortType={sortType}
                  onSortTypeChange={setSortType}
                  sortBy={sortBy}
                  onSortByChange={setSortBy}
                  sortByOptions={[
                    { value: "id", label: t("common:id") },
                    { value: "publishedAt", label: t("common:startAt") },
                    {
                      value: "master",
                      label: <>{t("music:difficulty")} (Master)</>,
                    },
                    {
                      value: "expert",
                      label: <>{t("music:difficulty")} (Expert)</>,
                    },
                    {
                      value: "append",
                      label: <>{t("music:difficulty")} (Append)</>,
                    },
                  ]}
                />
              </FilterRow>
              <FilterButtonsRow
                onApply={() => {
                  doFilter();
                  toggleFilterOpened();
                }}
                onReset={() => resetFilter()}
                resetDisabled={isFilterEmpty}
              />
            </ColumnGrid>
          </PaperContainer>
        </Collapse>
        <InfiniteScroll<IMusicInfo>
          ViewComponent={ListCard[viewGridType]}
          callback={callback}
          data={musics}
          gridSize={
            (
              {
                agenda: {
                  xs: 12,
                },
                comfy: {
                  xs: 12,
                },
                grid: {
                  lg: 3,
                  md: 4,
                  sm: 6,
                  xs: 12,
                },
              } as const
            )[viewGridType]
          }
        />
      </ContainerContent>
    </Fragment>
  );
});

export default MusicList;
