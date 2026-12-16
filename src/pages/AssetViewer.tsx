import React, {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  // useRef,
  useState,
} from "react";
import axios from "axios";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Avatar,
  // List,
  ListItemButton,
  ListItemAvatar,
  ListItemText,
  Paper,
  Typography,
  Backdrop,
  CircularProgress,
  Breadcrumbs,
  // Link,
  BreadcrumbsProps,
  Dialog,
  DialogTitle,
  DialogProps,
  DialogContent,
  IconButton,
  useTheme,
} from "@mui/material";
import { XMLParser } from "fast-xml-parser";
import { IAssetListElement, IListBucketResult } from "../types";
import { CloudDownload, Folder, OpenInNew } from "@mui/icons-material";
// import ArrowUpLeftBold from "~icons/mdi/arrow-up-left-bold";
import FileCodeOutline from "~icons/mdi/file-code-outline";
import FileImage from "~icons/mdi/file-image";
import FileVideo from "~icons/mdi/file-video";
import FileMusic from "~icons/mdi/file-music";
import DotsHorizontal from "~icons/mdi/dots-horizontal";
import { useLocation, Link as RouterLink } from "react-router";
import { useToggle } from "../utils";
import Image from "../components/helpers/Image";
import {
  JsonView,
  defaultStyles,
  darkStyles,
  collapseAllNested,
} from "react-json-view-lite";
import "react-json-view-lite/dist/index.css";
import AudioPlayer from "./music/AudioPlayer";
import { saveFile } from "../utils/saveFile";
import { List, RowComponentProps } from "react-window";
import { useRootStore } from "../stores/root";
import { assetUrl } from "../utils/urls";
import LinkNoDecoration from "../components/styled/LinkNoDecoration";
import TypographyHeader from "../components/styled/TypographyHeader";

const AssetListDirectory: React.FC<{
  prefix: string;
}> = ({ prefix }) => {
  return (
    <ListItemButton component={RouterLink} to={`/asset_viewer/${prefix}`}>
      <ListItemAvatar>
        <Avatar>
          <Folder />
        </Avatar>
      </ListItemAvatar>
      <ListItemText primary={prefix.split("/").slice(-2)[0]} />
    </ListItemButton>
  );
};

const AssetListFile: React.FC<{
  filePath: string;
  onClick: (filePath: string) => void;
}> = ({ filePath, onClick }) => {
  const fileIconMap: {
    [key: string]: React.ReactElement;
  } = {
    flac: <FileMusic fontSize="32" color="inherit" />,
    jpg: <FileImage fontSize="32" color="inherit" />,
    mp3: <FileMusic fontSize="32" color="inherit" />,
    mp4: <FileVideo fontSize="32" color="inherit" />,
    png: <FileImage fontSize="32" color="inherit" />,
    webp: <FileImage fontSize="32" color="inherit" />,
  };

  return (
    <ListItemButton onClick={() => onClick(filePath)}>
      <ListItemAvatar>
        {fileIconMap[
          filePath.split("/").slice(-1)[0].split(".").slice(-1)[0]
        ] || <FileCodeOutline fontSize="32" color="inherit" />}
      </ListItemAvatar>
      <ListItemText primary={filePath.split("/").slice(-1)[0]} />
    </ListItemButton>
  );
};

const AssetListMore: React.FC<unknown> = () => {
  return (
    <ListItemButton>
      <ListItemAvatar>
        <Avatar>
          <DotsHorizontal />
        </Avatar>
      </ListItemAvatar>
      <ListItemText primary="Loading More..." />
    </ListItemButton>
  );
};

// const AssetListItems: React.FC<{
//   parentPath: string;
//   folders: IListBucketResult["CommonPrefixes"];
//   files: IListBucketResult["Contents"];
//   isRoot: boolean;
//   hasContinue: boolean;
//   // onFolderClick: (prefix: string) => void;
//   onFileClick: (filePath: string) => void;
//   onContinue: (entries: readonly IntersectionObserverEntry[]) => void;
// }> = ({
//   parentPath,
//   folders,
//   files,
//   isRoot,
//   hasContinue,
//   onFileClick,
//   onContinue,
// }) => {
//   const { t } = useTranslation();

//   const observerCallback = useCallback(
//     (entries: readonly IntersectionObserverEntry[]) => onContinue(entries),
//     [onContinue]
//   );
//   const listElementRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     const currentObserver = new IntersectionObserver(observerCallback, {
//       threshold: 0.5,
//     });
//     const currentElement = listElementRef.current;
//     if (currentElement) currentObserver.observe(currentElement);

//     return () => {
//       if (currentElement) {
//         currentObserver.disconnect();
//       }
//     };
//   }, [observerCallback]);

//   return (
//     <Fragment>
//       {!isRoot && (
//         <ListItemButton
//           component={RouterLink}
//           to={`/asset_viewer/${parentPath}`}
//         >
//           <ListItemAvatar>
//             <Avatar>
//               <ArrowUpLeftBold />
//             </Avatar>
//           </ListItemAvatar>
//           <ListItemText primary={t("asset_viewer:parentFolder")} />
//         </ListItemButton>
//       )}
//       {(folders || []).map((CommonPrefix) => (
//         <AssetListDirectory
//           prefix={CommonPrefix.Prefix}
//           key={CommonPrefix.Prefix}
//         />
//       ))}
//       {(files || []).map((Content) => (
//         <AssetListFile
//           fileInfo={Content}
//           onClick={onFileClick}
//           key={Content.Key}
//         />
//       ))}
//       {hasContinue && (
//         <ListItemButton ref={listElementRef}>
//           <ListItemText primary="Loading More..." />
//         </ListItemButton>
//       )}
//     </Fragment>
//   );
// };

const AssetPreview: React.FC<{ filePath: string } & DialogProps> = ({
  filePath,
  ...props
}) => {
  const {
    palette: { mode },
  } = useTheme();
  const { region } = useRootStore();
  const url = useMemo(
    () => `${assetUrl.minio[region]}/${filePath}`,
    [filePath, region]
  );
  const [data, setData] = useState<unknown>(null);

  useEffect(() => {
    if (filePath.endsWith("asset")) {
      axios
        .get(url, { responseType: "json" })
        .then((res) => setData(res.data))
        .catch((error: unknown) => {
          console.error("Failed to load asset file:", error);
        });
    }
    return () => {
      setData(null);
    };
  }, [filePath, url]);

  return (
    <Dialog {...props} fullWidth maxWidth="md">
      <DialogTitle>
        {filePath.split("/").slice(-1)[0]}
        <IconButton component="a" href={url} target="_blank">
          <OpenInNew />
        </IconButton>
        <IconButton
          onClick={() => {
            void saveFile(url, filePath.split("/").slice(-1)[0]);
          }}
        >
          <CloudDownload />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        {filePath.endsWith("png") ||
        filePath.endsWith("webp") ||
        filePath.endsWith("jpg") ? (
          <Image src={url} bgColor="" showLoading />
        ) : filePath.endsWith("asset") ? (
          data === null ? (
            <CircularProgress size={32} />
          ) : (
            <JsonView
              data={data as object}
              shouldExpandNode={collapseAllNested}
              style={mode === "dark" ? darkStyles : defaultStyles}
            />
          )
        ) : filePath.endsWith("mp4") ? (
          <video src={url} controls style={{ width: "100%" }} />
        ) : filePath.endsWith("mp3") || filePath.endsWith("flac") ? (
          <AudioPlayer src={url} />
        ) : null}
      </DialogContent>
    </Dialog>
  );
};

const Breadcrumb: React.FC<{ paths: string[] } & BreadcrumbsProps> = ({
  paths,
  ...props
}) => {
  const { t } = useTranslation();

  return (
    <Breadcrumbs {...props}>
      {paths.length && paths[0] !== "" ? (
        <LinkNoDecoration to="/asset_viewer/">
          {t("asset_viewer:root")}
        </LinkNoDecoration>
      ) : (
        <Typography
          sx={{
            color: "text.primary",
          }}
        >
          {t("asset_viewer:root")}
        </Typography>
      )}
      {paths
        .filter((path) => path !== "")
        .map((path, idx, arr) =>
          idx === arr.length - 1 ? (
            <Typography
              key={path}
              sx={{
                color: "text.primary",
              }}
            >
              {path}
            </Typography>
          ) : (
            <LinkNoDecoration
              to={`/asset_viewer/${arr.slice(0, idx + 1).join("/")}`}
              key={path}
            >
              {path}
            </LinkNoDecoration>
          )
        )}
    </Breadcrumbs>
  );
};

type AssetListRowProps = {
  hasMore: boolean;
  listElements: IAssetListElement[];
  onFileClick: (filePath: string) => void;
};

const AssetListRow = ({
  ariaAttributes,
  index,
  style,
  hasMore,
  listElements,
  onFileClick,
}: RowComponentProps<AssetListRowProps>) => {
  const isLoaded =
    (!hasMore && !!listElements.length) || index < listElements.length;
  const element = listElements[index];
  return (
    <div style={style} {...ariaAttributes}>
      {isLoaded ? (
        element.type === "folder" ? (
          <AssetListDirectory prefix={element.path} />
        ) : element.type === "file" ? (
          <AssetListFile filePath={element.path} onClick={onFileClick} />
        ) : (
          "Unknown Element Type!"
        )
      ) : (
        <AssetListMore />
      )}
    </div>
  );
};

const AssetViewer = () => {
  const { region } = useRootStore();
  const { t } = useTranslation();
  // React Router v5 decoded the pathname (decodeURI); v7 keeps it encoded.
  const pathname = decodeURI(useLocation().pathname);
  const parser = useMemo(
    () =>
      new XMLParser({
        // S3 listings escape ' and " in keys as numeric entities, which
        // fast-xml-parser 5 decodes only with htmlEntities.
        htmlEntities: true,
        isArray: (name) => {
          if (["CommonPrefixes", "Contents"].includes(name)) return true;
          return false;
        },
      }),
    []
  );

  const [folderPath, setFolderPath] = useState<string[]>(
    pathname.split("/").slice(2)
  );
  const [listElements, setListElements] = useState<IAssetListElement[]>([]);
  const [continuationToken, setContinuationToken] = useState<
    string | undefined
  >(undefined);
  const [isFetching, setIsFetching] = useState(false);
  const [initialFetching, setInitialFetching] = useState(false);
  const [dialogOpen, toggleDialogOpen] = useToggle(false);
  const [previewFilePath, setPreviewFilePath] = useState("");
  const [resultCache, setResultCache] = useState<{
    [key: string]: IListBucketResult;
  }>({});

  const itemCount = useMemo(
    () =>
      !!continuationToken ? listElements.length + 1 : listElements.length || 1,
    [continuationToken, listElements.length]
  );

  useEffect(() => {
    document.title = t("title:assetViewer");
  }, [t]);

  const fetchStructure = useCallback(
    async (path: string, token?: string): Promise<IListBucketResult> => {
      // console.log(path + token, resultCache[path + token]);
      if (resultCache[path + token]) {
        return resultCache[path + token];
      }
      const baseURL = assetUrl.minio[region];
      const result = (
        await axios.get<string>(`/`, {
          baseURL,
          params: {
            "continuation-token": token,
            delimiter: "/",
            "list-type": "2",
            "max-keys": "500",
            prefix: path,
          },
          responseType: "text",
        })
      ).data;

      const parsed = parser.parse(result).ListBucketResult;
      setResultCache((cache) =>
        Object.assign({}, cache, {
          [path + token]: parsed,
        })
      );
      return parsed;
    },
    [parser, region, resultCache]
  );

  const loadMoreItems = useCallback(async () => {
    if (!isFetching) {
      setIsFetching(true);
      let url = folderPath.join("/");
      if (url.length && !url.endsWith("/")) url += "/";
      const data: IListBucketResult = await fetchStructure(
        url,
        continuationToken
      );

      let tmpArr: IAssetListElement[] = [];
      if (data.CommonPrefixes) {
        tmpArr = [
          ...tmpArr,
          ...data.CommonPrefixes.map((cps) => ({
            path: cps.Prefix,
            type: "folder" as const,
          })),
        ];
      }
      if (data.Contents) {
        tmpArr = [
          ...tmpArr,
          ...data.Contents.map((cts) => ({
            path: cts.Key,
            type: "file" as const,
          })),
        ];
      }
      if (data.NextContinuationToken)
        setContinuationToken(data.NextContinuationToken);
      else setContinuationToken(undefined);

      setListElements((listElements) => [...listElements, ...tmpArr]);

      setIsFetching(false);
    }
  }, [continuationToken, fetchStructure, folderPath, isFetching]);

  useEffect(() => {
    const path = pathname.split("/").slice(2);
    setFolderPath(path);
    setListElements([]);
    setContinuationToken(undefined);
    setInitialFetching(true);
  }, [pathname]);

  useEffect(() => {
    if (initialFetching) {
      setInitialFetching(false);
      loadMoreItems().catch((error: unknown) => {
        console.error("Failed to load asset list:", error);
      });
    }
  }, [initialFetching, loadMoreItems]);

  const onRowsRendered = useCallback(
    (
      _visibleRows: { startIndex: number; stopIndex: number },
      allRows: { startIndex: number; stopIndex: number }
    ) => {
      // allRows includes the overscan, like overscan*Index in v1.
      if (
        allRows.stopIndex !== allRows.startIndex &&
        allRows.stopIndex >= listElements.length
      ) {
        loadMoreItems().catch((error: unknown) => {
          console.error("Failed to load asset list:", error);
        });
      }
    },
    [listElements.length, loadMoreItems]
  );

  const onFileClick = useCallback(
    (filePath: string) => {
      setPreviewFilePath(filePath);
      toggleDialogOpen();
    },
    [toggleDialogOpen]
  );

  const rowProps = useMemo(
    () => ({ hasMore: !!continuationToken, listElements, onFileClick }),
    [continuationToken, listElements, onFileClick]
  );

  return (
    <Fragment>
      <TypographyHeader>{t("common:assetViewer")}</TypographyHeader>
      <Alert
        severity="warning"
        sx={(theme) => ({ margin: theme.spacing(1, 0) })}
      >
        {t("common:betaIndicator")}
      </Alert>
      <Breadcrumb
        paths={folderPath}
        sx={(theme) => ({
          marginBottom: theme.spacing(2),
          marginTop: theme.spacing(2),
        })}
      />
      <Paper
        variant="outlined"
        sx={{
          display: "flex",
          flex: 1,
          flexDirection: "column",
          position: "relative",
        }}
      >
        <Backdrop
          sx={{
            position: "absolute",
            zIndex: 1,
          }}
          open={isFetching}
        >
          <CircularProgress color="inherit" />
        </Backdrop>
        {/* Out of flow, so the Paper keeps its flex height and the list scrolls inside it. */}
        <List
          style={{ inset: 0, position: "absolute" }}
          rowComponent={AssetListRow}
          rowProps={rowProps}
          rowCount={itemCount}
          rowHeight={56}
          overscanCount={2}
          onRowsRendered={onRowsRendered}
        />
      </Paper>
      <AssetPreview
        filePath={previewFilePath}
        open={dialogOpen}
        onClose={() => toggleDialogOpen()}
      />
    </Fragment>
  );
};

export default AssetViewer;
