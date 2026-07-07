/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    domains: ['localhost', 'your-project.supabase.co'],
  },
};
module.exports = nextConfig;
