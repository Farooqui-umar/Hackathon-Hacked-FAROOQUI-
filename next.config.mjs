/** @type {import('next').NextConfig} */
const nextConfig = {
  // pdf2json uses Node.js built-ins — tell webpack to ignore them in client bundles
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        path: false,
        stream: false,
        crypto: false,
        buffer: false,
        zlib: false,
      };
    }
    return config;
  },
};

export default nextConfig;
