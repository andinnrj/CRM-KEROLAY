// Standalone Vite config (no longer depends on @lovable.dev/vite-tanstack-config).
// Replaces what that wrapper used to provide automatically:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, nitro
//   - "@" path alias -> handled by vite-tsconfig-paths reading tsconfig.json's `paths`
// Not replaced (Lovable-editor-only features, safe to drop outside Lovable):
//   - componentTagger (dev-only preview tagging inside the Lovable iframe)
//   - sandbox detection (port/host/strictPort auto-config for Lovable's preview iframe)
//   - built-in error logger plugin (see src/lib/lovable-error-reporting.ts, now a no-op outside Lovable)
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { nitro } from "nitro/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsConfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [
    tsConfigPaths({ projects: ["./tsconfig.json"] }),
    tanstackStart({
      // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
      server: { entry: "server" },
    }),
    viteReact(),
    tailwindcss(),
    nitro({
      // "node-server" is the most portable choice (VPS, Docker, Railway, Render, etc).
      // Swap this depending on where you deploy:
      //   - Vercel:      preset not required, Vercel's builder detects Nitro automatically
      //   - Cloudflare:  preset: "cloudflare-module"
      //   - Netlify:     use @netlify/vite-plugin-tanstack-start instead of this preset
      preset: "node-server",
    }),
  ],
});
