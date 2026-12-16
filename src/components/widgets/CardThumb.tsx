import { Grid } from "@mui/material";
import React, { useMemo } from "react";
import { ICardInfo } from "../../types.d";
import {
  cardRarityTypeToRarity,
  useCachedData,
  useCardType,
} from "../../utils";

import rarityNormal from "../../assets/rarity_star_normal.png";
import rarityAfterTraining from "../../assets/rarity_star_afterTraining.png";
import rarityBirthday from "../../assets/rarity_birthday.png";
import {
  attrIconMap,
  cardMasterRankSmallMap,
  cardThumbFrameMap,
  cardThumbMediumFrameMap,
} from "../../utils/resources";
import { clickOnActivationKey } from "../../utils/keyboard";
import { assetUrl } from "../../utils/urls";
import SvgSkeleton from "../styled/SvgSkeleton";
import Svg from "../styled/Svg";
import { LEGACY_GRID_NON_ITEM } from "../../utils/legacyGridCompat";

type CardThumbProps = {
  cardId: number;
  card?: ICardInfo;
  trained?: boolean;
  level?: number;
  masterRank?: number;
  power?: number;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  style?: React.CSSProperties;
} & React.HTMLProps<HTMLDivElement>;

const CardThumbRenderer: React.FC<
  Omit<CardThumbProps, "card"> & { card?: ICardInfo }
> = ({ card, trained = false, onClick, style, level, masterRank, power }) => {
  const { isBirthdayCard } = useCardType(card);
  const _trained = useMemo(() => {
    const maxNormalLevel = [0, 20, 30, 40, 50];
    if (card) {
      const rarity = cardRarityTypeToRarity[card.cardRarityType!];

      return (
        rarity >= 3 &&
        card.cardRarityType !== "rarity_birthday" &&
        (trained || (level && level > maxNormalLevel[rarity]))
      );
    }
  }, [card, level, trained]);

  const cardThumbImg = useMemo(() => {
    if (!card) {
      return "";
    }

    return `${assetUrl.minio.jp}/thumbnail/chara/${card.assetbundleName}_${
      _trained ? "after_training" : "normal"
    }.webp`;
  }, [card, _trained]);

  const rarityIcon = useMemo(
    () =>
      isBirthdayCard
        ? rarityBirthday
        : _trained
          ? rarityAfterTraining
          : rarityNormal,
    [isBirthdayCard, _trained]
  );

  return card ? (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? clickOnActivationKey : undefined}
      style={style}
    >
      <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 156 156">
        <image href={cardThumbImg} x="8" y="8" height="140" width="140" />
        {/* level */}
        {(level || power) && (
          <rect
            x="0"
            y="119"
            width="156"
            height="35"
            fill="black"
            fillOpacity="0.8"
          />
        )}
        {level && (
          <text
            x="15"
            y="144"
            width="156"
            height="30"
            fontSize="28"
            fontWeight="lighter"
            fill="white"
          >
            Lv.{level}
          </text>
        )}
        {power && (
          <text
            x="15"
            y="144"
            width="156"
            height="30"
            fontSize="28"
            fill="white"
          >
            {power}
          </text>
        )}
        {/* frame */}
        <image
          href={
            cardThumbFrameMap[
              String(
                isBirthdayCard
                  ? "bd"
                  : cardRarityTypeToRarity[card.cardRarityType!]
              )
            ]
          }
          x="0"
          y="0"
          height="156"
          width="156"
        />
        {/* attr */}
        <image
          href={attrIconMap[card.attr]}
          x="1"
          y="1"
          width="35"
          height="35"
        />
        {/* rarity */}
        {Array.from({
          length: isBirthdayCard
            ? 1
            : cardRarityTypeToRarity[card.cardRarityType!],
        }).map((_, i) => (
          <image
            key={`card-rarity-${i}`}
            href={rarityIcon}
            x={i * 26 + 10}
            y={level || power ? "87" : "118"}
            width="28"
            height="28"
          />
        ))}
        {/* masterRank */}
        {masterRank && (
          <image
            href={cardMasterRankSmallMap[String(masterRank)]}
            x="97"
            y="93"
            width="60"
            height="60"
          ></image>
        )}
      </Svg>
    </div>
  ) : (
    <SvgSkeleton variant="rectangular" />
  );
};

const CardThumbWithCachedData: React.FC<CardThumbProps> = ({
  cardId,
  card: _card,
  ...props
}) => {
  const [cards] = useCachedData<ICardInfo>("cards");
  const card = useMemo(
    () => cards?.find((elem) => elem.id === cardId),
    [cards, cardId]
  );

  return <CardThumbRenderer cardId={cardId} card={card} {...props} />;
};

const CardThumbWithGivenCard: React.FC<CardThumbProps> = ({
  card,
  ...props
}) => {
  return <CardThumbRenderer card={card} {...props} />;
};

export const CardThumb = React.memo((props: CardThumbProps) => {
  if (props.card) {
    return <CardThumbWithGivenCard {...props} />;
  }

  return <CardThumbWithCachedData {...props} />;
});

export const CardThumbs: React.FC<{ cardIds: number[] }> = ({ cardIds }) => {
  return (
    <Grid
      className={LEGACY_GRID_NON_ITEM}
      container
      direction="row"
      spacing={2}
      sx={{
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {cardIds.map((cardId, id) => (
        <Grid key={id} size={{ xs: 4, sm: 2 }}>
          <CardThumb cardId={cardId} />
        </Grid>
      ))}
    </Grid>
  );
};

// export const CardThumbsSkeleton: React.FC<{ length: number }> = ({
//   length = 1,
// }) => {
//   return (
//     <Grid
//       container
//       direction="row"
//       spacing={2}
//       justifyContent="center"
//       alignItems="center"
//     >
//       {Array.from({ length }).map((_, id) => (
//         <Grid key={id} item xs={4} md={2}>
//           <CardThumbSkeleton></CardThumbSkeleton>
//         </Grid>
//       ))}
//     </Grid>
//   );
// };

const CardThumbMediumComponent: React.FC<
  {
    cardId: number;
    trained: boolean;
    defaultImage?: string;
    level?: number;
    masterRank?: number;
    power?: number;
    onClick?: React.MouseEventHandler<HTMLDivElement>;
    style?: React.CSSProperties;
  } & React.HTMLProps<HTMLDivElement>
> = ({
  cardId,
  trained,
  defaultImage,
  level,
  masterRank,
  onClick,
  style,
  power,
}) => {
  const [cards] = useCachedData<ICardInfo>("cards");
  const card = useMemo(
    () => cards?.find((elem) => elem.id === cardId),
    [cards, cardId]
  );
  const { isBirthdayCard } = useCardType(card);
  const _trained = useMemo(() => {
    const maxNormalLevel = [0, 20, 30, 40, 50];
    if (card) {
      const rarity = cardRarityTypeToRarity[card.cardRarityType!];

      return (
        rarity >= 3 &&
        card.cardRarityType !== "rarity_birthday" &&
        (trained || (level && level > maxNormalLevel[rarity]))
      );
    }
  }, [card, level, trained]);

  const cardThumbImg = useMemo(() => {
    if (!card) {
      return "";
    }

    const imageType = isBirthdayCard
      ? "normal"
      : defaultImage
        ? defaultImage === "special_training"
          ? "after_training"
          : "normal"
        : _trained
          ? "after_training"
          : "normal";

    return `${assetUrl.minio.jp}/character/member_cutout/${card.assetbundleName}/${imageType}.webp`;
  }, [card, defaultImage, isBirthdayCard, _trained]);

  const rarityIcon = useMemo(
    () =>
      isBirthdayCard
        ? rarityBirthday
        : _trained
          ? rarityAfterTraining
          : rarityNormal,
    [isBirthdayCard, _trained]
  );
  const randomNum = useMemo(() => Math.floor(100 * Math.random()), []);

  return card ? (
    <div
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? clickOnActivationKey : undefined}
      style={style}
    >
      <Svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 520">
        <defs>
          <pattern
            width="330"
            height="520"
            id={`mediumThumb-${cardId}-${level}-${randomNum}`}
            patternUnits="userSpaceOnUse"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 330 520">
              <image
                preserveAspectRatio="none"
                href={cardThumbImg}
                x="-80"
                y="0"
                height="520"
                width="520"
              />
              {/* level */}
              <rect
                x="0"
                y="450"
                width="330"
                height="70"
                fill="black"
                fillOpacity="0.8"
              />
              <text
                x="30"
                y="493"
                width="200"
                height="50"
                fontSize="50"
                fill="white"
              >
                {!!level && `Lv.${level}`}
                {!!power && `${power}`}
              </text>
              {/* frame */}
              <image
                href={
                  cardThumbMediumFrameMap[
                    String(
                      isBirthdayCard
                        ? "bd"
                        : cardRarityTypeToRarity[card.cardRarityType!]
                    )
                  ]
                }
                x="0"
                y="0"
                height="520"
                width="330"
              />
              {/* attr */}
              <image
                href={attrIconMap[card.attr]}
                x="9"
                y="12"
                width="50"
                height="50"
              />
              {/* rarity */}
              {Array.from({
                length: isBirthdayCard
                  ? 1
                  : cardRarityTypeToRarity[card.cardRarityType!],
              }).map((_, i) => (
                <image
                  key={`card-rarity-${i}`}
                  href={rarityIcon}
                  x={i * 50 + 16}
                  y="395"
                  width="50"
                  height="50"
                />
              ))}
              {/* masterRank */}
              {masterRank && (
                <image
                  href={cardMasterRankSmallMap[String(masterRank)]}
                  x="225"
                  y="415"
                  width="95"
                  height="95"
                ></image>
              )}
            </svg>
          </pattern>
        </defs>
        <rect
          x="4"
          y="4"
          rx="30"
          ry="30"
          width="322"
          height="512"
          fill={`url(#mediumThumb-${cardId}-${level}-${randomNum})`}
        />
      </Svg>
    </div>
  ) : (
    <SvgSkeleton variant="rectangular" />
  );
};

export const CardThumbMedium = React.memo(CardThumbMediumComponent);
