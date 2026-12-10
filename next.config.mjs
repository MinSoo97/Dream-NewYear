/** @type {import('next').NextConfig} */
const nextConfig = {
  // 화면은 public/index.html 한 장, 메일 링크(/open?t=..., /cancel?t=...)도 같은 화면으로
  async rewrites() {
    return [
      { source: '/', destination: '/index.html' },
      { source: '/open', destination: '/index.html' },
      { source: '/cancel', destination: '/index.html' },
    ];
  },
};
export default nextConfig;
