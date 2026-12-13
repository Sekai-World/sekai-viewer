import { Grid, Switch } from "@mui/material";
import React, { Fragment } from "react";
import { useTranslation } from "react-i18next";
import FilterRow from "./FilterRow";
import FilterSearchField from "./FilterSearchField";
import SortSelects from "./SortSelects";

interface HonorCommonFilterRowsProps {
  sortType: string;
  onSortTypeChange: (sortType: string) => void;
  sortBy: string;
  onSortByChange: (sortBy: string) => void;
  searchTitle: string;
  onSearchTitleChange: (searchTitle: string) => void;
  isHonorGroupOnce: boolean;
  onHonorGroupOnceToggle: () => void;
}

/** Sort, title search and "group only once" rows of the honor list filters. */
const HonorCommonFilterRows: React.FC<HonorCommonFilterRowsProps> = ({
  sortType,
  onSortTypeChange,
  sortBy,
  onSortByChange,
  searchTitle,
  onSearchTitleChange,
  isHonorGroupOnce,
  onHonorGroupOnceToggle,
}) => {
  const { t } = useTranslation();

  return (
    <Fragment>
      <FilterRow label={t("filter:sort.caption")} labelMd={2} contentMd={10}>
        <SortSelects
          size="small"
          sortType={sortType}
          onSortTypeChange={onSortTypeChange}
          sortBy={sortBy}
          onSortByChange={onSortByChange}
          sortByOptions={[
            { value: "id", label: t("common:id") },
            { value: "seq", label: t("common:sequence") },
          ]}
        />
      </FilterRow>
      <FilterRow label={t("common:title")} labelMd={2} contentMd={10}>
        <FilterSearchField value={searchTitle} onChange={onSearchTitleChange} />
      </FilterRow>
      <FilterRow
        label={t("filter:honorType.group_only_once")}
        labelMd={2}
        contentMd={10}
      >
        <Grid container spacing={1}>
          <Grid item>
            <Switch
              checked={isHonorGroupOnce}
              onChange={() => onHonorGroupOnceToggle()}
            />
          </Grid>
        </Grid>
      </FilterRow>
    </Fragment>
  );
};

export default HonorCommonFilterRows;
