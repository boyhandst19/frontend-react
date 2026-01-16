// next.config.js for styled-components support
/** @type {import('next').NextConfig} */
const nextConfig = {
  compiler: {
    styledComponents: true,
    // Optionally, enable SSR for styled-components
    // ssr: true,
    // displayName: true,
    // preprocess: false,
  },
};

module.exports = nextConfig;
