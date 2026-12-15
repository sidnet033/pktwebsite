/** @type {import('next').NextConfig} */
const nextConfig = {
  // The Downloads page is now the Gallery. Old links keep working and land on the Downloads part of the new page.
  async redirects() {
    return [
      { source: "/downloads", destination: "/gallery#downloads", permanent: true },
      { source: "/pt/downloads", destination: "/pt/gallery#downloads", permanent: true },
    ];
  },
};
export default nextConfig;
