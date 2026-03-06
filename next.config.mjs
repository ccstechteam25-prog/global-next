/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "72.62.74.156",
        port: "4001",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "globalreputenews.com",
        pathname: "/uploads/**",
      },
    ],
  },
};

export default nextConfig;