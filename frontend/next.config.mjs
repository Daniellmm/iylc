// Registration, the shop, delegate dashboards and admin now live on the Men of Issachar Vision portal.
// Links to the pages this site used to have forward there, so old bookmarks and shared links keep working.
const portal = 'https://conference.menofissacharvision.com';

/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: '/shop/:path*', destination: `${portal}/shop/:path*`, permanent: false },
      { source: '/dashboard/:path*', destination: `${portal}/dashboard/:path*`, permanent: false },
      { source: '/admin/:path*', destination: `${portal}/admin/:path*`, permanent: false },
      { source: '/register/:path*', destination: `${portal}/register/:path*`, permanent: false },
    ];
  },
};

export default nextConfig;
