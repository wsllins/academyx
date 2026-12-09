import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: "/academyx",
  trailingSlash: true,
  pageExtensions: ["ts", "tsx"],
};

export default nextConfig;
