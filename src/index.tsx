import React, { Suspense } from "react";
import { createRoot } from "react-dom/client";

import App from "./pages/App";
// import * as serviceWorker from "./serviceWorker";
import { BrowserRouter as Router } from "react-router";
import "./modernizr-custom";
import { initGlobalI18n } from "./utils/i18n";
import "./index.css";
// import Axios from "axios";
// import localforage from "localforage";
// import { UserMetadatumModel, UserModel } from "./strapi-model";
import AppSkeleton from "./pages/AppSkeleton";
import { rootStore, RootStoreProvider } from "./stores/root";
import { initGoogleTagManager } from "./utils/gtm";

initGoogleTagManager("GTM-NFC6SW2");

// window.isChinaMainland = false;

(async () => {
  // let country = await localforage.getItem<string>("country");
  // if (!country) {
  //   country =
  //     (
  //       await Axios.get<{ data: { country: string } }>(
  //         `${import.meta.env.VITE_API_BACKEND_BASE}/country`
  //       )
  //     ).data.data.country || "unknown";
  //   localforage.setItem<string>("country", country);
  // }

  // window.isChinaMainland = country === "CN";
  await initGlobalI18n();

  if (import.meta.env.DEV) {
    const { worker } = await import("./mocks/browser.js");
    await worker.start();
  }

  const container = document.getElementById("root");
  const root = createRoot(container!);
  root.render(
    <React.StrictMode>
      <Router useTransitions={false}>
        <Suspense fallback={<AppSkeleton />}>
          <RootStoreProvider value={rootStore}>
            <App />
          </RootStoreProvider>
        </Suspense>
      </Router>
    </React.StrictMode>
  );
})().catch((error: unknown) => {
  console.error("Failed to start the app:", error);
});

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://bit.ly/CRA-PWA
// serviceWorker.register();
