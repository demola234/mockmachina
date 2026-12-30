import type { NextConfig } from 'next';

// A static export: `pnpm build` writes plain files to out/, which any static host can serve.
const config: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  reactStrictMode: true
};

export default config;
