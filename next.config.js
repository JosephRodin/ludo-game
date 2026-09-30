/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: {
      allowedOrigins: ['localhost:3000'],
    },
  },
  async redirects() {
    return [
      {
        source: '/seminars',
        destination: '/workshops',
        permanent: true,
      },
      {
        source: '/seminars/:path*',
        destination: '/workshops/:path*',
        permanent: true,
      },
    ]
  },
}

module.exports = nextConfig
