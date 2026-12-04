// @ts-check
import { defineConfig } from "astro/config";
import fs from "fs";
import vercel from "@astrojs/vercel";
import embeds from "astro-embed/integration";

import tailwindcss from "@tailwindcss/vite";

import opengraphImages, { presets } from "astro-opengraph-images";
import { brandedLogo } from "./src/opengraph";

import icon from "astro-icon";
import markdoc from "@astrojs/markdoc";
import react from "@astrojs/react";
import keystatic from "@keystatic/astro";

// https://astro.build/config
export default defineConfig({
  site: "https://odia.ar",
  output: "server",
  adapter: vercel(),

  build: { inlineStylesheets: "always" },

  server: {
    allowedHosts: process.env.AMP_ORB ? true : undefined,
  },

  vite: {
    plugins: [
      tailwindcss(),
      // In dev, /_image fetches the source file from `http://<Host>/@fs/...`.
      // Behind an orb portal that Host only answers on HTTPS, so point image
      // requests back at the local dev server.
      process.env.AMP_ORB && {
        name: "orb-portal-dev-images",
        configureServer(server) {
          server.middlewares.use((req, _res, next) => {
            if (req.url?.startsWith("/_image")) {
              req.headers.host = `localhost:${req.socket.localPort}`;
            }
            next();
          });
        },
      },
    ],
    ssr: {
      // ssr instead of rollupOptions
      external: ["@resvg/resvg-js"],
    },
    build: {
      rollupOptions: {
        external: ["@resvg/resvg-js", "astro-opengraph-images"],
      },
    },
    optimizeDeps: {
      exclude: ["@resvg/resvg-js"],
    },
  },

  integrations: [
    embeds(),
    markdoc({ allowHTML: true }),
    react(),
    keystatic(),
    opengraphImages({
      options: {
        fonts: [
          {
            name: "Merriweather",
            weight: 400,
            style: "normal",
            data: fs.readFileSync(
              "node_modules/@fontsource/merriweather/files/merriweather-latin-600-normal.woff"
            ),
          },
        ],
      },
      render: brandedLogo,
    }),
    icon(),
  ],
});
