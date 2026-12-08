import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/academyx",
  trailingSlash: true,
  pageExtensions: ["ts", "tsx"],
};

export default nextConfig;
