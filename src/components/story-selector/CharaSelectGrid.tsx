import React from "react";

import type { ICharaProfile } from "../../types.d";

import { charaIcons } from "../../utils/resources";

import { Grid, CardContent, Card, styled } from "@mui/material";

import LinkNoDecorationAlsoNoHover from "../styled/LinkNoDecorationAlsoHover";
const CardSelect = styled(Card)`
  &:hover {
    cursor: pointer;
    border: 1px solid rgba(255, 255, 255, 0.12);
  }
`;

import { CharaNameTrans } from "../helpers/ContentTrans";
import ImageWrapper from "../helpers/ImageWrapper";

const CharaSelectGrid: React.FC<{
  path: string;
  characterProfiles?: ICharaProfile[];
}> = ({ path, characterProfiles }) => (
  <Grid container spacing={1}>
    {!!characterProfiles &&
      characterProfiles.map((character) => (
        <Grid key={character.characterId} size={{ xs: 12, sm: 6, md: 3 }}>
          <LinkNoDecorationAlsoNoHover to={`${path}/${character.characterId}`}>
            <CardSelect>
              <CardContent>
                <Grid
                  container
                  sx={{
                    justifyContent: "center",
                  }}
                >
                  <Grid size={4}>
                    <ImageWrapper
                      src={
                        charaIcons[
                          `CharaIcon${character.characterId}` as "CharaIcon1"
                        ]
                      }
                      bgColor=""
                      directSrc
                      duration={0}
                    />
                  </Grid>
                </Grid>
              </CardContent>
              <CardContent>
                <CharaNameTrans
                  characterId={character.characterId}
                  originalProps={{
                    style: { overflow: "hidden" },
                    align: "center",
                  }}
                  translatedProps={{
                    style: { overflow: "hidden" },
                    align: "center",
                  }}
                />
              </CardContent>
            </CardSelect>
          </LinkNoDecorationAlsoNoHover>
        </Grid>
      ))}
  </Grid>
);

export default CharaSelectGrid;
