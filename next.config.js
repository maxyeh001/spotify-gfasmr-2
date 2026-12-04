/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return {
      beforeFiles: [
        // Serve the Simple Spotify static site at the root URL.
        { source: "/", destination: "/index.html" },
        // Share links: /u/<artist-slug> (and ?track=...) open the same page,
        // which deep-links to that artist / track on load.
        { source: "/u/:slug", destination: "/index.html" },
        // Track links: /u/<artist-slug>/audio (and ?track=...) open the same page.
        { source: "/u/:slug/audio", destination: "/index.html" },
        // Blog: real separate pages at /blog and /blog/<post-slug>.
        { source: "/blog", destination: "/assets/blog/index.html" },
        { source: "/blog/:slug", destination: "/assets/blog/:slug.html" },
      ],
    };
  },
};

module.exports = nextConfig;
