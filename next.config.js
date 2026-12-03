/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        // Serve the Simple Spotify static site at the root URL.
        { source: "/", destination: "/index.html" },
      ],
    };
  },
};

module.exports = nextConfig;
