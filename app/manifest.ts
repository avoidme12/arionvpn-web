import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
    return {
        name: "ArionVPN",
        short_name: "ArionVPN",
        description: "VPN на протоколах VLESS + Reality, gRPC, XHTTP и Hysteria2.",
        start_url: "/",
        display: "standalone",
        background_color: "#060606",
        theme_color: "#060606",
        lang: "ru",
        icons: [
            {
                src: "/icon.svg",
                sizes: "any",
                type: "image/svg+xml"
            }
        ]
    };
}
