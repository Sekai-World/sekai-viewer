import React from "react";
import {
  Grid,
  TextField,
  Collapse,
  FormControl,
  Select,
  MenuItem,
  Autocomplete,
} from "@mui/material";
import { useTranslation } from "react-i18next";
import {
  IMysekaiFixtureGenre,
  IMysekaiFixtureTag,
  IGameChara,
} from "../../types";
import { getGenreName } from "../../utils/mysekaiFixtureUtils";
import PaperContainer from "../../components/styled/PaperContainer";
import FilterRow from "../../components/filter/FilterRow";
import FilterSearchField from "../../components/filter/FilterSearchField";
import SortSelects from "../../components/filter/SortSelects";
import CharaIconFilterGroup from "../../components/filter/CharaIconFilterGroup";
import FilterButtonsRow from "../../components/filter/FilterButtonsRow";

import ColumnGrid from "../../components/styled/ColumnGrid";

interface MysekaiFixtureFilterProps {
  // Filter state
  searchQuery: string;
  setSearchQuery: (value: string) => void;
  filterGenre: string;
  setFilterGenre: (value: string) => void;
  filterSubGenre: string;
  setFilterSubGenre: (value: string) => void;
  filterTag: string;
  setFilterTag: (value: string) => void;
  filterChara: number[];
  setFilterChara: (value: number[]) => void;
  filterSketch: string;
  setFilterSketch: (value: string) => void;
  filterConvert: string;
  setFilterConvert: (value: string) => void;
  filterAssembled: string;
  setFilterAssembled: (value: string) => void;
  filterDisassembled: string;
  setFilterDisassembled: (value: string) => void;

  // Sort state
  sortType: string;
  setSortType: (value: string) => void;
  sortBy: string;
  setSortBy: (value: string) => void;

  // UI state
  filterOpen: boolean;

  // Data
  genres?: IMysekaiFixtureGenre[];
  subGenres?: IMysekaiFixtureGenre[];
  tags?: IMysekaiFixtureTag[];
  gameCharas?: IGameChara[];

  // Actions
  onApplyFilters: () => void;
  onResetFilter: () => void;
}

/** Yes/no select of one fixture status. */
const StatusSelect: React.FC<{
  value: string;
  onChange: (value: string) => void;
  label: string;
  yesLabel: string;
  noLabel: string;
}> = ({ value, onChange, label, yesLabel, noLabel }) => (
  <Grid size={{ xs: 12, md: 3 }}>
    <FormControl size="small" fullWidth>
      <Select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        label={label}
      >
        <MenuItem value="true">{yesLabel}</MenuItem>
        <MenuItem value="false">{noLabel}</MenuItem>
      </Select>
    </FormControl>
  </Grid>
);

const MysekaiFixtureFilter: React.FC<MysekaiFixtureFilterProps> = ({
  searchQuery,
  setSearchQuery,
  filterGenre,
  setFilterGenre,
  filterSubGenre,
  setFilterSubGenre,
  filterTag,
  setFilterTag,
  filterChara,
  setFilterChara,
  filterSketch,
  setFilterSketch,
  filterConvert,
  setFilterConvert,
  filterAssembled,
  setFilterAssembled,
  filterDisassembled,
  setFilterDisassembled,
  sortType,
  setSortType,
  sortBy,
  setSortBy,
  filterOpen,
  genres,
  subGenres,
  tags,
  gameCharas,
  onApplyFilters,
  onResetFilter,
}) => {
  const { t } = useTranslation();

  const handleCharaIconClick = (chara: IGameChara) => {
    const currentFilter = Array.isArray(filterChara) ? filterChara : [];
    if (currentFilter.includes(chara.id)) {
      setFilterChara(currentFilter.filter((id) => id !== chara.id));
    } else {
      setFilterChara([...currentFilter, chara.id]);
    }
  };

  const hasActiveFilters = !!(
    filterGenre ||
    filterSubGenre ||
    filterTag ||
    (Array.isArray(filterChara) && filterChara.length > 0) ||
    filterSketch ||
    filterConvert ||
    filterAssembled ||
    filterDisassembled ||
    searchQuery
  );

  return (
    <Collapse in={filterOpen}>
      <PaperContainer>
        <ColumnGrid container spacing={2}>
          {/* Search Field */}
          <FilterRow label={t("common:title")}>
            <FilterSearchField value={searchQuery} onChange={setSearchQuery} />
          </FilterRow>

          {/* Sort Controls */}
          <FilterRow label={t("filter:sort.caption")}>
            <SortSelects
              size="small"
              sortType={sortType}
              onSortTypeChange={setSortType}
              sortBy={sortBy}
              onSortByChange={setSortBy}
              sortByOptions={[
                { value: "id", label: t("common:id") },
                { value: "name", label: t("common:title") },
              ]}
            />
          </FilterRow>

          {/* Main Filters */}
          <FilterRow label={t("mysekai:fixture.genre")}>
            <Grid container spacing={1}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Autocomplete
                  size="small"
                  fullWidth
                  options={genres?.filter((genre) => genre.id !== 1) || []}
                  getOptionLabel={(option) => getGenreName(option.id, genres)}
                  value={
                    genres?.find((g) => g.id.toString() === filterGenre) || null
                  }
                  onChange={(_, newValue) => {
                    setFilterGenre(newValue ? newValue.id.toString() : "");
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder={t("mysekai:fixture.genre")}
                      size="small"
                    />
                  )}
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Autocomplete
                  size="small"
                  fullWidth
                  options={subGenres?.filter((sg) => sg.id !== 1) || []}
                  getOptionLabel={(option) => option.name}
                  value={
                    subGenres?.find(
                      (sg) => sg.id.toString() === filterSubGenre
                    ) || null
                  }
                  onChange={(_, newValue) => {
                    setFilterSubGenre(newValue ? newValue.id.toString() : "");
                  }}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      placeholder={t("mysekai:fixture.subGenre")}
                      size="small"
                    />
                  )}
                  isOptionEqualToValue={(option, value) =>
                    option.id === value.id
                  }
                />
              </Grid>
            </Grid>
          </FilterRow>

          {/* Tag Filter */}
          <FilterRow label={t("mysekai:fixture.tag")}>
            <Autocomplete
              size="small"
              fullWidth
              options={tags || []}
              getOptionLabel={(option) => option.name}
              value={tags?.find((t) => t.id.toString() === filterTag) || null}
              onChange={(_, newValue) => {
                setFilterTag(newValue ? newValue.id.toString() : "");
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder={t("mysekai:fixture.tag")}
                  size="small"
                />
              )}
              isOptionEqualToValue={(option, value) => option.id === value.id}
            />
          </FilterRow>

          {/* Character Filter */}
          <FilterRow label={t("mysekai:fixture.characterTalk")}>
            <CharaIconFilterGroup
              charas={gameCharas}
              selected={Array.isArray(filterChara) ? filterChara : []}
              onClick={handleCharaIconClick}
            />
          </FilterRow>

          {/* Status Filters */}
          <FilterRow label={t("mysekai:fixture.status")}>
            <Grid container spacing={1}>
              <StatusSelect
                value={filterSketch}
                onChange={setFilterSketch}
                label={t("mysekai:fixture.sketch.label")}
                yesLabel={t("mysekai:fixture.sketch.yes")}
                noLabel={t("mysekai:fixture.sketch.no")}
              />
              <StatusSelect
                value={filterConvert}
                onChange={setFilterConvert}
                label={t("mysekai:convert.label")}
                yesLabel={t("mysekai:convert.yes")}
                noLabel={t("mysekai:convert.no")}
              />
              <StatusSelect
                value={filterAssembled}
                onChange={setFilterAssembled}
                label={t("mysekai:fixture.assembled.label")}
                yesLabel={t("mysekai:fixture.assembled.yes")}
                noLabel={t("mysekai:fixture.assembled.no")}
              />
              <StatusSelect
                value={filterDisassembled}
                onChange={setFilterDisassembled}
                label={t("mysekai:fixture.disassembled.label")}
                yesLabel={t("mysekai:fixture.disassembled.yes")}
                noLabel={t("mysekai:fixture.disassembled.no")}
              />
            </Grid>
          </FilterRow>

          {/* Action Buttons */}
          <FilterButtonsRow
            onApply={onApplyFilters}
            onReset={onResetFilter}
            resetDisabled={!hasActiveFilters}
          />
        </ColumnGrid>
      </PaperContainer>
    </Collapse>
  );
};

export default MysekaiFixtureFilter;
