import {
  Avatar,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Container,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Popover,
  Switch,
  TextField,
  Typography,
} from "@mui/material";
import { Add, Check, RotateLeft, Save as SaveIcon } from "@mui/icons-material";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { useCurrentEvent, useStrapi } from "../../../utils/apiClient";
import { CardThumb } from "../../../components/widgets/CardThumb";
import rarityNormal from "../../../assets/rarity_star_normal.png";
import rarityAfterTraining from "../../../assets/rarity_star_afterTraining.png";
import rarityBirthday from "../../../assets/rarity_birthday.png";
import {
  attrSelectReducer,
  characterSelectReducer,
  raritySelectReducer,
  supportUnitSelectReducer,
} from "../../../stores/reducers";
import {
  attrIconMap,
  charaIcons,
  UnitLogoMiniMap,
} from "../../../utils/resources";
import {
  ICardInfo,
  IEventDeckBonus,
  IEventInfo,
  IGameCharaUnit,
  IUnitProfile,
} from "../../../types.d";
import {
  cardRarityTypeToRarity,
  useAlertSnackbar,
  useCachedData,
  useLocalStorage,
  useToggle,
} from "../../../utils";
import { ContentTrans } from "../../../components/helpers/ContentTrans";
import { useAssetI18n, useCharaName } from "../../../utils/i18n";
import { useRootStore } from "../../../stores/root";
import { ISekaiCardState, ISekaiCardTeam } from "../../../stores/sekai";
import { observer } from "mobx-react-lite";
import { autorun } from "mobx";
import FilterCardsModal from "../../../components/widgets/FilterCardsModal";
import FilterRow from "../../../components/filter/FilterRow";
import FilterToggleButton from "../../../components/filter/FilterToggleButton";
import FilterButtonsRow from "../../../components/filter/FilterButtonsRow";
import SortSelects from "../../../components/filter/SortSelects";
import ToggleChipGroup from "../../../components/filter/ToggleChipGroup";

import ColumnGrid from "../../../components/styled/ColumnGrid";

type EditableSekaiCardField =
  | "level"
  | "masterRank"
  | "skillLevel"
  | "trained"
  | "story1Unlock"
  | "story2Unlock";

const SekaiUserCardList = observer(() => {
  const { t } = useTranslation();
  const {
    jwtToken,
    sekai: { sekaiCardTeamMap, setSekaiCardTeam },
    region,
  } = useRootStore();
  const { putSekaiCards, deleteSekaiCards } = useStrapi(jwtToken, region);
  const getCharaName = useCharaName();
  const { currEvent, isLoading: isCurrEventLoading } = useCurrentEvent();
  const { getTranslated } = useAssetI18n();
  const { showError, showSuccess } = useAlertSnackbar();

  const [cards] = useCachedData<ICardInfo>("cards");
  const [events] = useCachedData<IEventInfo>("events");
  const [eventDeckBonuses] = useCachedData<IEventDeckBonus>("eventDeckBonuses");
  const [charaUnits] = useCachedData<IGameCharaUnit>("gameCharacterUnits");
  const [unitProfiles] = useCachedData<IUnitProfile>("unitProfiles");

  const [cardList, setCardList] = useState<ISekaiCardState[]>([]);
  const [card, setCard] = useState<ISekaiCardState>();
  const [editList, setEditList] = useState<ISekaiCardState[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [deleteCardIds, setDeleteCardIds] = useState<number[]>([]);
  const [addCardIds, setAddCardIds] = useState<number[]>([]);
  const [filterOpen, toggleFilterOpen] = useToggle(false);
  const [excludedCardIds, setExcludedCardIds] = useState<number[]>([]);
  const [characterSelected, dispatchCharacterSelected] = useReducer(
    characterSelectReducer,
    JSON.parse(
      localStorage.getItem("user-profile-sekai-cards-filter-charas") || "[]"
    )
  );
  const [attrSelected, dispatchAttrSelected] = useReducer(
    attrSelectReducer,
    JSON.parse(
      localStorage.getItem("user-profile-sekai-cards-filter-attrs") || "[]"
    )
  );
  const [raritySelected, dispatchRaritySelected] = useReducer(
    raritySelectReducer,
    JSON.parse(
      localStorage.getItem("user-profile-sekai-cards-filter-rarities") || "[]"
    )
  );
  const [supportUnitSelected, dispatchSupportUnitSelected] = useReducer(
    supportUnitSelectReducer,
    JSON.parse(
      localStorage.getItem("user-profile-sekai-cards-filter-support-units") ||
        "[]"
    )
  );
  const [sortType, setSortType] = useLocalStorage<string>(
    "user-profile-sekai-cards-sort-type",
    "asc"
  );
  const [sortBy, setSortBy] = useLocalStorage<string>(
    "user-profile-sekai-cards-sort-by",
    "id"
  );
  const [addCardDialogVisible, setAddCardDialogVisible] = useState(false);

  const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null);
  const open = useMemo(() => Boolean(anchorEl), [anchorEl]);

  const [anchorElEvent, setAnchorElEvent] = useState<HTMLButtonElement | null>(
    null
  );
  const eventOpen = useMemo(() => Boolean(anchorElEvent), [anchorElEvent]);
  const [eventId, setEventId] = useState(1);

  const [sekaiCardTeam, setLocalSekaiCardTeam] = useState<ISekaiCardTeam>();

  useEffect(() => {
    autorun(() => {
      setLocalSekaiCardTeam(sekaiCardTeamMap.get(region));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!!cards && !!cards.length && !!sekaiCardTeam) {
      let _cardList = (sekaiCardTeam.cards || []).map((elem) =>
        Object.assign({}, elem, {
          card: cards.find((c) => c.id === elem.cardId)!,
        })
      );
      // apply modifications
      _cardList = _cardList.filter(
        (card) => !deleteCardIds.includes(card.cardId)
      );
      _cardList = _cardList.map((card) =>
        Object.assign(
          {},
          card,
          editList.find((el) => el.cardId === card.cardId) || {}
        )
      );
      _cardList = [
        ..._cardList,
        ...addCardIds.map((cardId) =>
          Object.assign(
            {},
            editList.find((el) => el.cardId === cardId),
            {
              card: cards.find((c) => c.id === cardId)!,
            }
          )
        ),
      ];
      if (_cardList.length && characterSelected.length) {
        _cardList = _cardList.filter((elem) =>
          characterSelected.includes(elem.card.characterId)
        );
      }
      if (_cardList.length && attrSelected.length) {
        _cardList = _cardList.filter((elem) =>
          attrSelected.includes(elem.card.attr)
        );
      }
      if (_cardList.length && raritySelected.length) {
        const rarityFilter = raritySelected.map((rs) => rs.cardRarityType);
        _cardList = _cardList.filter((c) =>
          rarityFilter.includes(c.card.cardRarityType!)
        );
      }
      if (supportUnitSelected.length) {
        _cardList = _cardList.filter(
          (elem) =>
            elem.card.supportUnit === "none" ||
            supportUnitSelected.includes(elem.card.supportUnit)
        );
      }
      setExcludedCardIds(_cardList.map((cl) => cl.card.id));
      switch (sortBy) {
        case "level":
          setCardList(
            _cardList.sort((a, b) =>
              sortType === "asc" ? a.level - b.level : b.level - a.level
            )
          );
          break;
        case "rarity":
          setCardList(
            _cardList.sort((a, b) =>
              sortType === "asc"
                ? cardRarityTypeToRarity[a.card.cardRarityType] -
                  cardRarityTypeToRarity[b.card.cardRarityType]
                : cardRarityTypeToRarity[b.card.cardRarityType] -
                  cardRarityTypeToRarity[a.card.cardRarityType]
            )
          );
          break;
        default:
          setCardList(
            _cardList
              .sort((a, b) =>
                sortType === "asc"
                  ? a.card[sortBy as "id"] - b.card[sortBy as "id"]
                  : b.card[sortBy as "id"] - a.card[sortBy as "id"]
              )
              .map((card) => {
                const { card: _, ...newCard } = card;
                return newCard;
              })
          );
      }
    }
  }, [
    addCardIds,
    attrSelected,
    cards,
    characterSelected,
    deleteCardIds,
    editList,
    raritySelected,
    region,
    sekaiCardTeam,
    sortBy,
    sortType,
    supportUnitSelected,
  ]);

  useEffect(() => {
    if (!isCurrEventLoading && currEvent) {
      setEventId(currEvent.eventId);
    }
  }, [currEvent, isCurrEventLoading]);

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLDivElement>, card: ISekaiCardState) => {
      setAnchorEl(event.currentTarget);
      setCard(card);
    },
    []
  );

  const handleClose = useCallback(() => {
    setAnchorEl(null);
    setCard(undefined);
  }, []);

  const handleEventClose = useCallback(() => {
    setAnchorElEvent(null);
  }, []);

  const handleChange = useCallback(
    (value: number | boolean, key: EditableSekaiCardField) => {
      if (card) {
        const newCard = Object.assign({}, card, {
          [key]: value,
        });
        setCard(newCard);
        // const idx = cardList.findIndex((c) => c.cardId === card.cardId);
        // setCardList((cards) => [
        //   ...cards.slice(0, idx),
        //   newCard,
        //   ...cards.slice(idx + 1),
        // ]);

        const editIdx = editList.findIndex((c) => c.cardId === card.cardId);
        if (editIdx === -1) {
          setEditList((cards) => [...cards, newCard]);
        } else {
          setEditList((cards) => [
            ...cards.slice(0, editIdx),
            newCard,
            ...cards.slice(editIdx + 1),
          ]);
        }
      }
    },
    [card, editList]
  );

  const handleDelete = useCallback(() => {
    if (!card) return;
    const idx = cardList.findIndex((c) => c.cardId === card.cardId);
    const editIdx = editList.findIndex((el) => el.cardId === card.cardId);
    if (editIdx !== -1)
      setEditList((cards) => [
        ...cards.slice(0, editIdx),
        ...cards.slice(editIdx + 1),
      ]);
    const addIdx = addCardIds.findIndex((id) => card.cardId === id);
    if (addIdx !== -1)
      setAddCardIds((ids) => [
        ...ids.slice(0, addIdx),
        ...ids.slice(addIdx + 1),
      ]);
    else setDeleteCardIds((dc) => [...dc, cardList![idx].cardId]);
    // setCardList((cards) => [...cards.slice(0, idx), ...cards.slice(idx + 1)]);
    handleClose();
  }, [addCardIds, card, cardList, editList, handleClose]);

  const handleCardThumbClick = useCallback(
    (card: ICardInfo) => {
      // avoid duplication
      const existedCard =
        cardList.find((_card) => _card.cardId === card.id) ||
        editList.find((_card) => _card.cardId === card.id);

      if (existedCard) return;

      // check is deleted
      const alreadyDeletedIdx = deleteCardIds.findIndex((id) => id === card.id);
      if (alreadyDeletedIdx !== -1) {
        setDeleteCardIds([
          ...deleteCardIds.slice(0, alreadyDeletedIdx),
          ...deleteCardIds.slice(alreadyDeletedIdx + 1),
        ]);
      } else {
        setAddCardIds((ids) => [...ids, card.id]);
      }

      const maxLevel = [0, 20, 30, 50, 60];
      // const maxPower = card.cardParameters
      //   .filter((elem) => elem.cardLevel === maxLevel[card.rarity])
      //   .reduce((sum, elem) => sum + elem.power, 0);
      setEditList((list) => [
        ...list,
        {
          cardId: card.id,
          level: maxLevel[cardRarityTypeToRarity[card.cardRarityType!]],
          masterRank: 0,
          skillLevel: 1,
          story1Unlock: true,
          story2Unlock: true,
          trainable:
            card.cardRarityType !== "rarity_birthday" &&
            cardRarityTypeToRarity[card.cardRarityType!] >= 3,
          trained:
            card.cardRarityType !== "rarity_birthday" &&
            cardRarityTypeToRarity[card.cardRarityType!] >= 3,
        },
      ]);
      // setCardList((list) => [
      //   ...list,
      //   {
      //     cardId: card.id,
      //     masterRank: 0,
      //     skillLevel: 1,
      //     level: maxLevel[card.rarity],
      //     trained: card.rarity >= 3,
      //     story1Unlock: true,
      //     story2Unlock: true,
      //   },
      // ]);
      // setFilteredCards((cards) => cards.filter((c) => c.id !== card.id));
    },
    [cardList, deleteCardIds, editList]
  );

  const getMaxRarity = useCallback(
    (card: ISekaiCardState) => {
      const maxLevel = [0, 20, 30, 50, 60];
      if (cards) {
        const c = cards.find((c) => c.id === card.cardId);
        if (c) {
          const rarity = cardRarityTypeToRarity[c.cardRarityType!];
          let level = maxLevel[rarity];
          if (card.trainable && !card.trained) level -= 10;

          return level;
        }
      }

      return 1;
    },
    [cards]
  );

  return !!sekaiCardTeam ? (
    <Grid container spacing={1}>
      <Grid size={12}>
        <Grid
          container
          sx={{
            justifyContent: "space-between",
          }}
        >
          <Grid>
            <Grid container spacing={1}>
              <Grid>
                <Button
                  variant="contained"
                  color="primary"
                  disabled={
                    isSaving || (!editList.length && !deleteCardIds.length)
                  }
                  startIcon={
                    isSaving ? <CircularProgress size={24} /> : <SaveIcon />
                  }
                  onClick={async () => {
                    setIsSaving(true);
                    try {
                      if (editList.length)
                        await putSekaiCards(sekaiCardTeam.id, editList);
                      if (deleteCardIds.length)
                        await deleteSekaiCards(sekaiCardTeam.id, deleteCardIds);
                      setEditList([]);
                      setDeleteCardIds([]);
                      setAddCardIds([]);
                      const sct = Object.assign({}, sekaiCardTeam, {
                        cards: cardList,
                      });
                      setSekaiCardTeam(sct, region);
                      // setSekaiCardTeam(sct);
                      showSuccess(t("user:profile.card_list.submit_success"));
                    } catch (error) {
                      showError(t("user:profile.card_list.submit_error"));
                    }
                    setIsSaving(false);
                  }}
                >
                  {t("common:save")}
                </Button>
              </Grid>
              <Grid>
                <Button
                  variant="contained"
                  color="primary"
                  disabled={
                    isSaving || (!deleteCardIds.length && !editList.length)
                  }
                  onClick={() => {
                    setEditList([]);
                    setDeleteCardIds([]);
                    setAddCardIds([]);
                    setCardList(
                      sekaiCardTeam.cards ? [...sekaiCardTeam.cards] : []
                    );
                  }}
                  startIcon={<RotateLeft />}
                >
                  {t("common:reset")}
                </Button>
              </Grid>
              <Grid>
                <Button
                  variant="contained"
                  color="primary"
                  disabled={isSaving}
                  onClick={() => {
                    setAddCardDialogVisible(true);
                  }}
                  startIcon={<Add />}
                >
                  {t("user:profile.card_list.button.add_card")}
                </Button>
              </Grid>
            </Grid>
          </Grid>
          <Grid>
            <Grid container spacing={1}>
              <Grid>
                <FilterToggleButton
                  showSortIcon
                  badgeInvisible={
                    !characterSelected.length &&
                    !attrSelected.length &&
                    !raritySelected.length
                  }
                  selected={filterOpen}
                  onClick={() => toggleFilterOpen()}
                />
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      </Grid>
      <Grid size={12}>
        <Collapse in={filterOpen}>
          <ColumnGrid container spacing={2}>
            <FilterRow
              label={t("filter:character.caption")}
              spaceBetween={false}
            >
              <ToggleChipGroup
                options={Array.from({ length: 26 }, (_, idx) => idx + 1)}
                selected={characterSelected}
                dispatch={dispatchCharacterSelected}
                storeName="user-profile-sekai-cards-filter-charas"
                getKey={(charaId) => "chara-filter-" + (charaId - 1)}
                getAvatar={(charaId) => (
                  <Avatar
                    alt={getCharaName(charaId)}
                    src={charaIcons[`CharaIcon${charaId}` as "CharaIcon1"]}
                  />
                )}
                getLabel={(charaId) => getCharaName(charaId)}
              />
            </FilterRow>
            <FilterRow label={t("common:attribute")} spaceBetween={false}>
              <ToggleChipGroup
                options={["cute", "mysterious", "cool", "happy", "pure"]}
                selected={attrSelected}
                dispatch={dispatchAttrSelected}
                storeName="user-profile-sekai-cards-filter-attrs"
                getKey={(attr) => "attr-filter-" + attr}
                getAvatar={(attr) => (
                  <Avatar alt={attr} src={attrIconMap[attr as "cool"]} />
                )}
                getLabel={(attr) => (
                  <Typography
                    variant="body2"
                    style={{ textTransform: "capitalize" }}
                  >
                    {attr}
                  </Typography>
                )}
              />
            </FilterRow>
            {characterSelected.some((cId) => cId >= 21) && (
              <FilterRow label={t("common:support_unit")}>
                <ToggleChipGroup
                  options={
                    unitProfiles
                      ? [
                          "theme_park",
                          "street",
                          "idol",
                          "school_refusal",
                          "light_sound",
                        ]
                      : []
                  }
                  selected={supportUnitSelected}
                  dispatch={dispatchSupportUnitSelected}
                  storeName="user-profile-sekai-cards-filter-support-units"
                  getKey={(supportUnit) => "supportUnit-filter-" + supportUnit}
                  getAvatar={(supportUnit) => (
                    <Avatar
                      alt={supportUnit}
                      src={UnitLogoMiniMap[supportUnit as "idol"]}
                    />
                  )}
                  getLabel={(supportUnit) => (
                    <Typography variant="body2">
                      {getTranslated(
                        `unit_profile:${supportUnit}.name`,
                        unitProfiles!.find((up) => up.unit === supportUnit)!
                          .unitName
                      )}
                    </Typography>
                  )}
                />
              </FilterRow>
            )}
            <FilterRow label={t("card:rarity")} spaceBetween={false}>
              <Grid container spacing={1}>
                {[1, 2, 3, 4, 5].map((rarity) => (
                  <Grid key={rarity}>
                    <Chip
                      clickable
                      color={
                        raritySelected.map((rs) => rs.rarity).includes(rarity)
                          ? "primary"
                          : "default"
                      }
                      label={
                        <Grid container>
                          {Array.from({
                            length: rarity === 5 ? 1 : rarity,
                          }).map((_, idx) => (
                            <Grid key={`rarity-${idx}`}>
                              <img
                                src={
                                  rarity >= 5
                                    ? rarityBirthday
                                    : rarity >= 3
                                      ? rarityAfterTraining
                                      : rarityNormal
                                }
                                alt="rarity star"
                                height="16"
                              ></img>
                            </Grid>
                          ))}
                        </Grid>
                      }
                      onClick={() => {
                        if (
                          raritySelected.map((rs) => rs.rarity).includes(rarity)
                        ) {
                          dispatchRaritySelected({
                            payload: {
                              cardRarityType:
                                rarity === 5
                                  ? "rarity_birthday"
                                  : `rarity_${rarity}`,
                              rarity,
                            },
                            storeName:
                              "user-profile-sekai-cards-filter-rarities",
                            type: "remove",
                          });
                        } else {
                          dispatchRaritySelected({
                            payload: {
                              cardRarityType:
                                rarity === 5
                                  ? "rarity_birthday"
                                  : `rarity_${rarity}`,
                              rarity,
                            },
                            storeName:
                              "user-profile-sekai-cards-filter-rarities",
                            type: "add",
                          });
                        }
                      }}
                    />
                  </Grid>
                ))}
              </Grid>
            </FilterRow>
            <FilterRow label={t("filter:sort.caption")} spaceBetween={false}>
              <SortSelects
                sortType={sortType}
                onSortTypeChange={setSortType}
                sortBy={sortBy}
                onSortByChange={setSortBy}
                sortByOptions={[
                  { value: "id", label: t("common:id") },
                  { value: "rarity", label: t("common:rarity") },
                  { value: "level", label: t("common:level") },
                  { value: "releaseAt", label: t("common:startAt") },
                  { value: "power", label: t("card:power"), disabled: true },
                ]}
              />
            </FilterRow>
            <FilterButtonsRow
              resetColor="primary"
              resetDisabled={
                !characterSelected.length &&
                !attrSelected.length &&
                // !skillSelected.length &&
                !raritySelected.length
              }
              onReset={() => {
                dispatchCharacterSelected({
                  payload: 0,
                  storeName: "user-profile-sekai-cards-filter-charas",
                  type: "reset",
                });
                dispatchAttrSelected({
                  payload: "",
                  storeName: "user-profile-sekai-cards-filter-attrs",
                  type: "reset",
                });
                dispatchRaritySelected({
                  payload: {
                    cardRarityType: "",
                    rarity: 0,
                  },
                  storeName: "user-profile-sekai-cards-filter-rarities",
                  type: "reset",
                });
                // dispatchSkillSelected({
                //   type: "reset",
                //   payload: "",
                // });
                dispatchSupportUnitSelected({
                  payload: "",
                  storeName: "user-profile-sekai-cards-filter-support-units",
                  type: "reset",
                });
              }}
            >
              <Grid>
                <Button
                  variant="contained"
                  color="primary"
                  disabled={!events || !eventDeckBonuses || !charaUnits}
                  onClick={(e) => {
                    setAnchorElEvent(e.currentTarget);
                  }}
                >
                  {t("card:apply_event_filter")}
                </Button>
              </Grid>
            </FilterButtonsRow>
          </ColumnGrid>
        </Collapse>
      </Grid>
      <Grid size={12}>
        <Grid container spacing={1}>
          {/* {JSON.stringify(cardList)} */}
          {cardList.map((card) => (
            <Grid key={card.cardId} size={{ xs: 3, sm: 2, lg: 1 }}>
              <CardThumb
                cardId={card.cardId}
                trained={Boolean(card.trained)}
                level={card.level}
                masterRank={card.masterRank}
                onClick={(e) => handleClick(e, card)}
                style={{ cursor: "pointer" }}
              />
            </Grid>
          ))}
        </Grid>
      </Grid>
      <Popover
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          horizontal: "center",
          vertical: "top",
        }}
        transformOrigin={{
          horizontal: "center",
          vertical: "bottom",
        }}
      >
        {card && (
          <Container>
            <ColumnGrid container spacing={1}>
              <Grid>
                <TextField
                  label={t("card:cardLevel")}
                  value={card.level}
                  type="number"
                  onChange={(e) =>
                    handleChange(Number(e.target.value), "level")
                  }
                  fullWidth
                  slotProps={{
                    htmlInput: {
                      max: getMaxRarity(card),
                      min: "1",
                    },
                  }}
                />
              </Grid>
              <Grid>
                <TextField
                  label={t(
                    "user:profile.import_card.table.row.card_master_rank"
                  )}
                  value={card.masterRank}
                  type="number"
                  onChange={(e) =>
                    handleChange(Number(e.target.value), "masterRank")
                  }
                  fullWidth
                  slotProps={{
                    htmlInput: {
                      max: "5",
                      min: "0",
                    },
                  }}
                />
              </Grid>
              <Grid>
                <TextField
                  label={t("card:skillLevel")}
                  value={card.skillLevel}
                  type="number"
                  onChange={(e) =>
                    handleChange(Number(e.target.value), "skillLevel")
                  }
                  fullWidth
                  slotProps={{
                    htmlInput: {
                      max: "4",
                      min: "1",
                    },
                  }}
                />
              </Grid>
              <Grid>
                <FormControlLabel
                  control={<Switch checked={Boolean(card.trained)} />}
                  label={t("card:trained") as string}
                  onChange={(e, checked) => handleChange(checked, "trained")}
                />
              </Grid>
              <Grid>
                <FormControlLabel
                  control={<Switch checked={Boolean(card.story1Unlock)} />}
                  label={t("card:sideStory1Unlocked") as string}
                  onChange={(e, checked) =>
                    handleChange(checked, "story1Unlock")
                  }
                />
              </Grid>
              <Grid>
                <FormControlLabel
                  control={<Switch checked={Boolean(card.story2Unlock)} />}
                  label={t("card:sideStory2Unlocked") as string}
                  onChange={(e, checked) =>
                    handleChange(checked, "story2Unlock")
                  }
                />
              </Grid>
              <Grid>
                <Button
                  variant="contained"
                  color="secondary"
                  onClick={handleDelete}
                >
                  {t("common:delete")}
                </Button>
              </Grid>
            </ColumnGrid>
          </Container>
        )}
      </Popover>
      <FilterCardsModal
        open={addCardDialogVisible}
        onCardSelected={handleCardThumbClick}
        onClose={() => setAddCardDialogVisible(false)}
        excludeCardIds={excludedCardIds}
      />
      <Popover
        open={eventOpen}
        anchorEl={anchorElEvent}
        onClose={handleEventClose}
        anchorOrigin={{
          horizontal: "center",
          vertical: "top",
        }}
        transformOrigin={{
          horizontal: "center",
          vertical: "bottom",
        }}
      >
        <Container style={{ paddingBottom: "1em", paddingTop: "1em" }}>
          <TextField
            select
            label={t("common:event")}
            value={eventId}
            onChange={(e) => setEventId(Number(e.target.value))}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="start">
                    <IconButton
                      size="small"
                      onClick={() => {
                        const bonuses = eventDeckBonuses!.filter(
                          (edb) =>
                            edb.eventId === eventId &&
                            edb.bonusRate === 50 &&
                            edb.cardAttr
                        );
                        const attr = bonuses[0].cardAttr;
                        dispatchRaritySelected({
                          payload: {
                            cardRarityType: "",
                            rarity: 0,
                          },
                          storeName: "user-profile-sekai-cards-filter-rarities",
                          type: "reset",
                        });
                        dispatchAttrSelected({
                          payload: attr!,
                          storeName: "user-profile-sekai-cards-filter-attrs",
                          type: "add",
                        });
                        const charas = bonuses.map((bonus) =>
                          charaUnits!.find(
                            (cu) => cu.id === bonus.gameCharacterUnitId
                          )!
                        );
                        dispatchCharacterSelected({
                          payload: 0,
                          storeName: "user-profile-sekai-cards-filter-charas",
                          type: "reset",
                        });
                        charas.forEach((chara) =>
                          dispatchCharacterSelected({
                            payload: chara.gameCharacterId,
                            storeName: "user-profile-sekai-cards-filter-charas",
                            type: "add",
                          })
                        );
                        dispatchSupportUnitSelected({
                          payload: "",
                          storeName:
                            "user-profile-sekai-cards-filter-support-units",
                          type: "reset",
                        });
                        charas
                          .filter((chara) => chara.gameCharacterId >= 21)
                          .forEach((chara) => {
                            dispatchSupportUnitSelected({
                              payload: chara.unit,
                              storeName:
                                "user-profile-sekai-cards-filter-support-units",
                              type: "add",
                            });
                          });
                        handleEventClose();
                      }}
                      disabled={eventId === 0}
                    >
                      <Check />
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          >
            {events &&
              events.map((ev) => (
                <MenuItem key={ev.id} value={ev.id}>
                  <ContentTrans
                    original={ev.name}
                    contentKey={`event_name:${ev.id}`}
                  />
                </MenuItem>
              ))}
          </TextField>
        </Container>
      </Popover>
    </Grid>
  ) : null;
});

export default SekaiUserCardList;
