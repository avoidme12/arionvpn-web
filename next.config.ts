import type { NextConfig } from "next";

const API_INTERNAL = process.env.API_INTERNAL_URL || "http://127.0.0.1:3060";

const nextConfig: NextConfig = {
    poweredByHeader: false,
    reactStrictMode: true,
    compress: true,
    async headers() {
        return [
            {
                source: "/:path*",
                headers: [
                    { key: "X-Content-Type-Options", value: "nosniff" },
                    { key: "X-Frame-Options", value: "SAMEORIGIN" },
                    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
                    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
                    { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }
                ]
            }
        ];
    },
    async rewrites() {
        return [
            { source: "/api/:path*", destination: `${API_INTERNAL}/api/:path*` },
            { source: "/uploads/:path*", destination: `${API_INTERNAL}/uploads/:path*` }
        ];
    }
};

export default nextConfig;
