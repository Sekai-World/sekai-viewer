import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { readFileSync } from "node:fs";
import svgr from "vite-plugin-svgr";
import Icons from "unplugin-icons/vite";
import { VitePWA } from "vite-plugin-pwa";

const getPackageName = (id: string): string | undefined => {
  const normalizedId = id.replaceAll("\\", "/").split("?")[0];
  const nodeModulesIndex = normalizedId.lastIndexOf("/node_modules/");
  if (nodeModulesIndex < 0) return undefined;

  const segments = normalizedId
    .slice(nodeModulesIndex + "/node_modules/".length)
    .split("/");
  return segments[0]?.startsWith("@")
    ? segments.slice(0, 2).join("/")
    : segments[0];
};

const packageChunkNames = new Map<string, string>([
  ["react", "vendor-react-runtime"],
  ["react-dom", "vendor-react-runtime"],
  ["react-is", "vendor-react-runtime"],
  ["scheduler", "vendor-react-runtime"],
  ["mobx", "vendor-mobx-runtime"],
  ["mobx-state-tree", "vendor-mobx-runtime"],
  ["@mui/material", "vendor-mui-material"],
  ["@mui/icons-material", "vendor-mui-icons"],
  ["@mui/lab", "vendor-mui-lab"],
  ["@mui/x-data-grid", "vendor-mui-data-grid"],
  ["@mui/x-date-pickers", "vendor-mui-date-pickers"],
  ["@huggingface/transformers", "vendor-huggingface-transformers"],
  ["onnxruntime-web", "vendor-onnxruntime"],
  ["onnxruntime-common", "vendor-onnxruntime"],
  ["openai", "vendor-openai-sdk"],
  ["@anthropic-ai/sdk", "vendor-anthropic-sdk"],
  ["@google/generative-ai", "vendor-google-generative-ai"],
  ["pixi.js", "vendor-pixi-entry"],
]);

const vendorChunkName = (id: string): string | undefined => {
  const packageName = getPackageName(id);
  if (!packageName) return undefined;

  const packageChunkName = packageChunkNames.get(packageName);
  if (packageChunkName) return packageChunkName;
  if (!packageName.startsWith("@pixi/")) return undefined;

  const pixiPackage = packageName
    .slice("@pixi/".length)
    .replace(/[^a-zA-Z0-9-]/g, "-");
  return `vendor-pixi-${pixiPackage}`;
};

const packageVersion = JSON.parse(
  readFileSync(new URL("./package.json", import.meta.url), "utf8")
).version as string;

export default defineConfig({
  define: {
    "import.meta.env.PACKAGE_VERSION": JSON.stringify(packageVersion),
  },
  build: {
    outDir: "build",
    rolldownOptions: {
      // Required with includeDependenciesRecursively: false, otherwise vendor
      // chunks can run before their dependencies (seen on /event).
      preserveEntrySignatures: "allow-extension",
      output: {
        strictExecutionOrder: true,
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [{ name: vendorChunkName }],
        },
      },
    },
  },
  optimizeDeps: {
    exclude: ["@ffmpeg/ffmpeg", "@ffmpeg/util"],
  },
  plugins: [
    react(),
    svgr(),
    Icons({
      autoInstall: true,
      compiler: "jsx",
    }),
    VitePWA({
      filename: "service-worker.ts",
      includeAssets: ["favicon.ico", "robots.txt", "images/**/*.png"],
      manifest: {
        display: "standalone",
        icons: [192, 512].map((size) => ({
          sizes: `${size}x${size}`,
          src: `images/icons/legacy-${size}.png`,
          type: "image/png",
        })),
        id: "/",
        name: "Sekai Viewer Legacy",
        orientation: "any",
        scope: "/",
        short_name: "Sekai Legacy",
        start_url: "/",
        theme_color: "#298a7b",
      },
      srcDir: "src",
      strategies: "injectManifest",
      injectManifest: {
        globIgnores: ["**/ort-wasm-*.wasm"],
      },
    }),
  ],
  server: {
    host: "127.0.0.1",
    port: 3000,
    proxy: {
      "/api": {
        // target: "http://localhost:9999",
        changeOrigin: true,

        rewrite: (path) => path.replace(/^\/api/, ""),
        target: "https://api.sekai.best",
      },
      "/minio/": {
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/minio/, ""),
        target: "https://storage.sekai.best",
      },
      "/sekai-jp-assets": {
        changeOrigin: true,
        target: "https://storage.sekai.best",
      },
      "/sekai-en-assets": {
        changeOrigin: true,
        target: "https://storage.sekai.best",
      },
      "/sekai-tc-assets": {
        changeOrigin: true,
        target: "https://storage.sekai.best",
      },
      "/sekai-best-assets": {
        changeOrigin: true,
        target: "https://storage.sekai.best",
      },
      "/strapi/sekai-current-event": {
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/strapi/, ""),
        target: "https://strapi.sekai.best",
      },
      "/strapi": {
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/strapi/, ""),
        target: "http://localhost:1337",
      },
      "/test-static": {
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/test-static/, ""),
        target: "http://localhost:8000",
      },
    },
  },
});
