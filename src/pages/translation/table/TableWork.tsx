import {
  Button,
  Chip,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";
import { GridColDef, DataGrid, GridPaginationModel } from "@mui/x-data-grid";
import React, {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { useRootStore } from "../../../stores/root";
import { LanguageModel, TranslationModel } from "../../../strapi-model";
import { useStrapi } from "../../../utils/apiClient";
import { useStickyRowSelection } from "../../../utils/useStickyRowSelection";
import { observer } from "mobx-react-lite";
import LinkNoDecoration from "../../../components/styled/LinkNoDecoration";

interface Props {
  languages: LanguageModel[];
  // onSelected?: (param: RowSelectedParams) => void;
}

const TableMe: React.FC<Props> = observer(() => {
  const { t } = useTranslation();
  const {
    jwtToken,
    user: { metadata },
    settings: { languages },
  } = useRootStore();
  const { getTranslations, getTranslationCount, putTranslationId } =
    useStrapi(jwtToken);

  const [translations, setTranslations] = useState<TranslationModel[]>([]);
  const [rowCount, setRowCount] = useState(0);
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 1,
    pageSize: 5,
  });
  const [loading, setLoading] = useState(false);
  const [selectedWork, setSelectedWork] = useState<TranslationModel>();
  const rowSelection = useStickyRowSelection((param, { api }) => {
    // The selection empties when the page's rows are replaced.
    const id = [...param.ids][0];
    setSelectedWork(
      id === undefined
        ? undefined
        : (api!.getCellValue(id, "data") as TranslationModel)
    );
  });
  const [selectedSourceLanguage, setSelectedSourceLanguage] = useState(0);
  const [selectedTargetLanguage, setSelectedTargetLanguage] = useState(0);

  const updateData = useCallback(async () => {
    setLoading(true);

    const params = Object.assign(
      {},
      {
        targetLang_in: selectedTargetLanguage
          ? [selectedTargetLanguage]
          : metadata?.languages.map((lang) => lang.id),
      },
      selectedSourceLanguage
        ? {
            sourceLang: selectedSourceLanguage,
          }
        : {}
    );
    setRowCount(await getTranslationCount(params));
    const newRows = await getTranslations(
      paginationModel.page - 1,
      paginationModel.pageSize,
      params
    );

    setTranslations(newRows);
    setLoading(false);
  }, [
    getTranslationCount,
    getTranslations,
    metadata?.languages,
    paginationModel.page,
    paginationModel.pageSize,
    selectedSourceLanguage,
    selectedTargetLanguage,
  ]);

  useEffect(() => {
    updateData().catch((error: unknown) => {
      console.error("Failed to load translations:", error);
    });
  }, [
    getTranslations,
    paginationModel.page,
    paginationModel.pageSize,
    updateData,
  ]);

  const columns = useMemo(
    (): GridColDef[] => [
      { field: "id", headerName: t("common:id"), width: 80 },
      {
        field: "isFin",
        headerName: "Status",
        width: 150,
        renderCell(params) {
          return (
            <Chip
              label={
                params.value
                  ? t("translate:status.finished")
                  : t("translate:status.inprogress")
              }
              color={params.value ? "primary" : "secondary"}
            />
          );
        },
      },
      {
        field: "sourceSlug",
        headerName: "Source",
        width: 150,
        renderCell(params) {
          return (
            <LinkNoDecoration
              to={`/${(params.value as string).replace(":", "/")}`}
              target="_blank"
            >
              {params.value}
            </LinkNoDecoration>
          );
        },
      },
      {
        field: "sourceLang",
        headerName: "Language",
        width: 120,
        valueGetter(value: LanguageModel) {
          return value.name;
        },
      },
      {
        field: "targetSlug",
        headerName: "Target",
        width: 150,
        renderCell(params) {
          return (
            <LinkNoDecoration
              to={`/${(params.value as string).replace(":", "/")}${
                params.row["isFin"] ? "" : "?preview=true"
              }`}
              target="_blank"
            >
              {params.value}
            </LinkNoDecoration>
          );
        },
      },
      {
        field: "targetLang",
        headerName: "Language",
        width: 120,
        valueGetter(value: LanguageModel) {
          return value.name;
        },
      },
    ],
    [t]
  );

  return (
    <Fragment>
      <Grid container spacing={2}>
        <Grid>
          <FormControl>
            <InputLabel htmlFor="table-lang-filter">
              {t("filter:language.source")}
            </InputLabel>
            <Select
              id="table-lang-filter"
              value={selectedSourceLanguage}
              onChange={(e) =>
                setSelectedSourceLanguage(e.target.value as number)
              }
              style={{ minWidth: "150px" }}
              label={t("filter:language.source")}
            >
              <MenuItem value={0}>{t("filter:not_set")}</MenuItem>
              {languages.map((lang) => (
                <MenuItem value={lang.id} key={lang.code}>
                  {lang.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid>
          <FormControl>
            <InputLabel htmlFor="table-lang-filter">
              {t("filter:language.target")}
            </InputLabel>
            <Select
              id="table-lang-filter"
              value={selectedTargetLanguage}
              onChange={(e) =>
                setSelectedTargetLanguage(e.target.value as number)
              }
              style={{ minWidth: "150px" }}
              label={t("filter:language.target")}
            >
              <MenuItem value={0}>{t("filter:not_set")}</MenuItem>
              {metadata?.languages.map((lang) => (
                <MenuItem value={lang.id} key={lang.code}>
                  {lang.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>
      <br />
      <div style={{ height: "350px" }}>
        <DataGrid
          rows={translations}
          columns={columns}
          pagination
          paginationModel={paginationModel}
          rowCount={rowCount}
          paginationMode="server"
          onPaginationModelChange={(model) => setPaginationModel(model)}
          loading={loading}
          rowHeight={45}
          {...rowSelection}
          disableColumnFilter
        />
      </div>
      <br />
      <Grid container spacing={2}>
        <Grid>
          {selectedWork?.isFin ? (
            <Button
              variant="contained"
              color="secondary"
              disabled={!selectedWork}
              onClick={() =>
                putTranslationId(selectedWork!.id, { isFin: false }).then(
                  () => {
                    setSelectedWork(
                      Object.assign({}, selectedWork, { isFin: false })
                    );
                    updateData().catch((error: unknown) => {
                      console.error("Failed to load translations:", error);
                    });
                  }
                )
              }
            >
              {t("translate:button.mark_unfinished")}
            </Button>
          ) : (
            selectedWork?.isFin === false && (
              <Button
                variant="contained"
                color="primary"
                disabled={!selectedWork}
                onClick={() =>
                  putTranslationId(selectedWork!.id, { isFin: true }).then(
                    () => {
                      setSelectedWork(
                        Object.assign({}, selectedWork, { isFin: true })
                      );
                      updateData().catch((error: unknown) => {
                        console.error("Failed to load translations:", error);
                      });
                    }
                  )
                }
              >
                {t("translate:button.mark_finished")}
              </Button>
            )
          )}
        </Grid>
        {selectedWork?.isFin === false && (
          <Grid>
            <Button
              variant="contained"
              color="primary"
              disabled={!selectedWork}
              component={Link}
              to={`/translation/${selectedWork?.sourceSlug}?targetLang=${selectedWork?.targetLang?.id}`}
            >
              {t("translate:button.continue_translate")}
            </Button>
          </Grid>
        )}
      </Grid>
    </Fragment>
  );
});

export default TableMe;
