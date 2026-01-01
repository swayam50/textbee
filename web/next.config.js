/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  i18n: {
    locales: ['en-US'],
    defaultLocale: 'en-US',
  },
  output: 'standalone',

  async redirects() {
    return [
      {
        source: '/',
        destination: '/dashboard',
        permanent: true,
      },
      {
        source: '/android',
        destination: process.env.NEXT_PUBLIC_DOWNLOAD_URL || 'https://github.com/wulfcodes/wulfsms/releases',
        permanent: false,
      },
    ]
  },
}



module.exports = nextConfig;
