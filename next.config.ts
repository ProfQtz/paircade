import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Metadata is derived entirely from local content, with no asynchronous I/O.
  // Send it in the original head for every reader, including non-JS previews.
  htmlLimitedBots: /.*/,
};

export default nextConfig;
