import { Box, Typography } from "@mui/material";
import { observer } from "mobx-react-lite";
import React, { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router";
import { useRootStore } from "../../stores/root";

const scriptUrl =
  "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js";

function requestAd(client: string) {
  if (!document.querySelector(`script[src^="${scriptUrl}"]`)) {
    const script = document.createElement("script");
    script.async = true;
    script.crossOrigin = "anonymous";
    script.src = `${scriptUrl}?client=${client}`;
    document.head.appendChild(script);
  }
  const ads = window as Window & { adsbygoogle?: unknown[] };
  (ads.adsbygoogle ??= []).push({});
}

function Unit({ client, slot }: { client: string; slot: string }) {
  const { t } = useTranslation();
  const ref = useRef<HTMLModElement>(null);
  const requested = useRef(false);

  useEffect(() => {
    const unit = ref.current;
    if (!unit || requested.current || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || !unit.isConnected || requested.current)
        return;
      observer.disconnect();
      requested.current = true;
      try {
        requestAd(client);
      } catch {
        // A rejected unit must not interrupt the page.
        unit.style.display = "none";
      }
    });
    observer.observe(unit);
    return () => observer.disconnect();
  }, [client]);

  return (
    <Box
      sx={{
        width: "100%",
        minWidth: 0,
        "&:has([data-ad-status='filled'])": { my: 2 },
        "&:not(:has([data-ad-status='filled'])) > span": { display: "none" },
        "& > ins[data-ad-status='unfilled']": { display: "none !important" },
      }}
    >
      <Typography component="span" variant="caption" color="text.secondary">
        {t("common:advertisement", { defaultValue: "Advertisement" })}
      </Typography>
      <ins
        ref={ref}
        className="adsbygoogle"
        style={{ display: "block" }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </Box>
  );
}

type Place = "home" | "announcement" | "detail";

export default observer(function AdSenseBlock({ place }: { place: Place }) {
  const { user } = useRootStore();
  const { pathname } = useLocation();
  const client: string = import.meta.env.VITE_ADSENSE_CLIENT ?? "";
  const slot: string =
    {
      home: import.meta.env.VITE_ADSENSE_SLOT_HOME,
      announcement: import.meta.env.VITE_ADSENSE_SLOT_ANNOUNCEMENT,
      detail: import.meta.env.VITE_ADSENSE_SLOT_DETAIL,
    }[place] ?? "";

  if (
    import.meta.env.VITE_ADSENSE_ENABLED !== "true" ||
    !/^ca-pub-\d{16}$/.test(client) ||
    !/^\d{10}$/.test(slot) ||
    (user.token && !user.userinfo) ||
    ["translator", "patron", "developer"].includes(user.userinfo?.role ?? "")
  )
    return null;

  return <Unit key={pathname} client={client} slot={slot} />;
});
