import { Grid } from "@mui/material";
import React from "react";
import { IGameChara } from "../../types.d";
import { useCharaName } from "../../utils/i18n";
import { charaIcons } from "../../utils/resources";
import FilterIconButton from "./FilterIconButton";

interface CharaIconFilterGroupProps {
  charas?: IGameChara[];
  selected: number[];
  onClick: (chara: IGameChara) => void;
}

/** Character icon toggles for a filter row. */
const CharaIconFilterGroup: React.FC<CharaIconFilterGroupProps> = ({
  charas,
  selected,
  onClick,
}) => {
  const getCharaName = useCharaName();

  return (
    <Grid container spacing={1}>
      {(charas || []).map((chara) => (
        <Grid key={"chara-filter-" + chara.id} item>
          <FilterIconButton
            title={getCharaName(chara.id)}
            alt={getCharaName(chara.id)}
            src={charaIcons[`CharaIcon${chara.id}` as "CharaIcon1"]}
            selected={selected.includes(chara.id)}
            onClick={() => onClick(chara)}
          />
        </Grid>
      ))}
    </Grid>
  );
};

export default CharaIconFilterGroup;
