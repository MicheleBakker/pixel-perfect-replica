// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// Never set ssr.external or resolve.external: the Worker has no runtime module resolution, so
// the build fails. Never add compression (compressPublicAssets, vite-plugin-compression):
// hosting already compresses at the edge.
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Match the managed config's sandbox detection; external Pages builds need no
// deployment server. Nitro's node-server starts a listener on import and exports
// {}, but the prerender shim needs a fetch-compatible default export.
const isLovableSandbox = process.env['LOVABLE_SANDBOX'] === '1' || Boolean(process.env['DEV_SERVER__PROJECT_PATH']);

export default defineConfig({
  vite: {
    ...(!isLovableSandbox ? {
      environments: {
        client: { build: { outDir: '.output/public' } },
      },
    } : {}),
    optimizeDeps: {
      // Optimize the initial UI together, before navigation mounts any Radix slots.
      // Reject stale graph requests instead of mixing two React module identities.
      include: [
        '@radix-ui/react-slot',
        '@radix-ui/react-dialog',
        '@tanstack/react-query',
        'lucide-react',
        'class-variance-authority',
        'clsx',
        'tailwind-merge',
      ],
      ignoreOutdatedRequests: false,
    },
  },
  // TanStack's own server entry renders static HTML externally. Keep Lovable's
  // managed deployment plugin and output contract untouched inside its sandbox.
  nitro: isLovableSandbox ? {} : false,
  tanstackStart: {
    pages: [{ path: '/' }],
    prerender: { enabled: true, autoStaticPathsDiscovery: false },
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
