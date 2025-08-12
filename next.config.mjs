/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export", // ENSURE THIS IS PRESENT: Enables static HTML export
  reactStrictMode: true,

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "m.media-amazon.com",
        port: "",
        pathname: "/images/**",
      },
    ],
    unoptimized: true, // ENSURE THIS IS PRESENT: Important for static export image handling
  },

  experimental: {},
};

export default nextConfig;
