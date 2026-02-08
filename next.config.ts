// import type { NextConfig } from "next";

// const nextConfig: NextConfig = {
//   /* config options here */
//   headers() {
//     return [
//       {
//         source: "/(.*)",
//         headers: [
//           {
//             key: "Content-Security-Policy",
//             value: ""
//           }
//         ]
//       }
//     ];
//   }
// };

// export default nextConfig;

/** @type {import('next').NextConfig} */
const nextConfig = {
  headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: ""
          }
        ]
      }
    ];
  }
};

module.exports = nextConfig;
export default nextConfig;
