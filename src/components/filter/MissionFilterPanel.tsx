import { Collapse, Grid } from "@mui/material";
import React, { Fragment } from "react";
import { useTranslation } from "react-i18next";
import PaperContainer from "../styled/PaperContainer";
import FilterButtonsRow from "./FilterButtonsRow";
import FilterRow from "./FilterRow";
import FilterToggleButton from "./FilterToggleButton";
import SortSelects from "./SortSelects";
import ToggleChipGroup from "./ToggleChipGroup";

import ColumnGrid from "../styled/ColumnGrid";

interface MissionFilterPanelProps {
  filterOpen: boolean;
  onToggleFilterOpen: () => void;
  missionTypes: string[];
  missionTypeSelected: string[];
  dispatchMissionTypeSelected: React.Dispatch<{
    type: "add" | "remove" | "reset";
    payload: string;
    storeName: string;
  }>;
  /** localStorage key of the selected mission types. */
  storeName: string;
  sortType: string;
  onSortTypeChange: (sortType: string) => void;
  sortBy: string;
  onSortByChange: (sortBy: string) => void;
  /**
   * Render the sort and reset rows inside the mission type row instead of
   * after it (the beginner mission list has always been laid out this way).
   */
  nestRowsInTypeRow?: boolean;
}

/** Filter toggle and filter panel (mission type, sort, reset) of mission lists. */
const MissionFilterPanel: React.FC<MissionFilterPanelProps> = ({
  filterOpen,
  onToggleFilterOpen,
  missionTypes,
  missionTypeSelected,
  dispatchMissionTypeSelected,
  storeName,
  sortType,
  onSortTypeChange,
  sortBy,
  onSortByChange,
  nestRowsInTypeRow = false,
}) => {
  const { t } = useTranslation();

  const sortAndResetRows = (
    <Fragment>
      <FilterRow label={t("filter:sort.caption")}>
        <SortSelects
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
      <FilterButtonsRow
        resetColor="primary"
        resetDisabled={!missionTypeSelected.length}
        onReset={() => {
          dispatchMissionTypeSelected({
            type: "reset",
            payload: "",
            storeName,
          });
        }}
      />
    </Fragment>
  );

  return (
    <Fragment>
      <Grid
        container
        style={{ marginBottom: "0.5rem" }}
        sx={{
          justifyContent: "flex-end",
        }}
      >
        <FilterToggleButton
          showSortIcon
          badgeInvisible={!missionTypeSelected.length}
          selected={filterOpen}
          onClick={onToggleFilterOpen}
        />
      </Grid>
      <Collapse in={filterOpen}>
        <PaperContainer>
          <ColumnGrid container spacing={1}>
            <FilterRow
              label={t("filter:missionType.caption")}
              after={nestRowsInTypeRow ? sortAndResetRows : undefined}
            >
              <ToggleChipGroup
                options={missionTypes}
                selected={missionTypeSelected}
                dispatch={dispatchMissionTypeSelected}
                storeName={storeName}
                getKey={(tag) => "mission-type-" + tag}
                getLabel={(tag) => t(`mission:type.${tag}`)}
              />
            </FilterRow>
            {!nestRowsInTypeRow && sortAndResetRows}
          </ColumnGrid>
        </PaperContainer>
      </Collapse>
    </Fragment>
  );
};

export default MissionFilterPanel;
