/** @type {import('next').NextConfig} */
const isExport = process.env.NEXT_OUTPUT === "export";

// For GitHub Pages project sites the app lives under /<repo-name>; set NEXT_BASE_PATH=/<repo-name>.
const basePath = process.env.NEXT_BASE_PATH || "";

const nextConfig = {
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  reactStrictMode: true,
  // `NEXT_OUTPUT=export npm run build` produces a fully static site in ./out (any static host works).
  ...(isExport ? { output: "export", trailingSlash: true, images: { unoptimized: true } } : {}),
  transpilePackages: ["three"],
};

export default nextConfig;
