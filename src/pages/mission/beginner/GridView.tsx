import React from "react";
import { IBeginnerMission } from "../../../types.d";
import { MissionGridView } from "../normal/GridView";

const GridView: React.FC<{ data?: IBeginnerMission }> = ({ data }) => (
  <MissionGridView
    data={data}
    contentKeyPrefix="beginner_mission"
    wrap="nowrap"
    materialItemContainer
  />
);

export default GridView;
