import { Fragment, useMemo } from "react";
import { useParams } from "react-router";
import Announcement from "./editor/Announcement";
import React from "react";

const TranslationEditor = () => {
  const { slug } = useParams() as { slug: string };

  const [modelName] = useMemo(() => slug.split(":"), [slug]);

  return (
    <Fragment>
      {modelName === "announcement" && <Announcement slug={slug} />}
    </Fragment>
  );
};

export default TranslationEditor;
