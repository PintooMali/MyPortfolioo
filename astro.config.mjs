// @ts-check
import sitemap from "@astrojs/sitemap";
import { defineConfig, fontProviders } from "astro/config";

export default defineConfig({
  // Used for canonical URLs, Open Graph tags, the sitemap and robots.txt.
  // Change this one line if you move to a custom domain.
  site: "https://pintoomali0015.netlify.app",
  output: "static",
  trailingSlash: "always",
  build: { inlineStylesheets: "always" },
  // The Anime Realm is a private corner of the site, so keep it out of search.
  integrations: [sitemap({ filter: (page) => !page.includes("/anime-realm/") })],
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Archivo",
      cssVariable: "--font-archivo",
      fallbacks: ["system-ui", "sans-serif"],
      options: {
        variants: [
          {
            src: ["./src/assets/fonts/archivo-latin-variable.woff2"],
            weight: "400 800",
            style: "normal",
            stretch: "100% 125%",
          },
        ],
      },
    },
  ],
});
