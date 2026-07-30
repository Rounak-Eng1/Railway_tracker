import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // maplibre-gl v6 is ESM-only and uses `new URL(worker, import.meta.url)` for Web Workers.
  // Turbopack cannot statically resolve this pattern, so we switch to webpack bundler.
  // All map rendering happens client-side (dynamic import + ssr:false), so this is safe.
  turbopack: {},
};

export default nextConfig;
