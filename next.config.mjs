/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static HTML export to out/ for GitHub Pages (the site has no server-side features)
  output: "export",
  reactStrictMode: true,
  transpilePackages: ["three", "@react-three/fiber", "@react-three/drei"],
};

export default nextConfig;
