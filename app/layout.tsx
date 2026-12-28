import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import CookieNotice from "@/components/CookieNotice";
import { SITE_URL, SITE_NAME, SITE_TITLE, SITE_DESCRIPTION, SITE_KEYWORDS } from "@/lib/site";

const display = Space_Grotesk({
    subsets: ["latin"],
    weight: ["400", "500", "700"],
    variable: "--font-display",
    display: "swap"
});

const body = Inter({
    subsets: ["latin", "cyrillic"],
    weight: ["400", "500", "600", "700"],
    variable: "--font-body",
    display: "swap"
});

const mono = JetBrains_Mono({
    subsets: ["latin", "cyrillic"],
    weight: ["400"],
    variable: "--font-mono",
    display: "swap"
});

export const metadata: Metadata = {
    metadataBase: new URL(SITE_URL),
    title: {
        default: SITE_TITLE,
        template: `%s — ${SITE_NAME}`
    },
    description: SITE_DESCRIPTION,
    keywords: SITE_KEYWORDS,
    applicationName: SITE_NAME,
    creator: SITE_NAME,
    publisher: SITE_NAME,
    category: "technology",
    alternates: {
        canonical: "/"
    },
    openGraph: {
        type: "website",
        locale: "ru_RU",
        siteName: SITE_NAME,
        url: SITE_URL,
        title: "ArionVPN — уйдите в тень. Интернет останется.",
        description: "Шифрование соединения и скрытый IP-адрес. Современные протоколы, включается одной кнопкой.",
        images: [
            {
                url: "/og-image.png",
                width: 1200,
                height: 630,
                alt: "ArionVPN — VPN, который шифрует трафик и скрывает ваш IP"
            }
        ]
    },
    twitter: {
        card: "summary_large_image",
        title: "ArionVPN — уйдите в тень. Интернет останется.",
        description: "Шифрование соединения и скрытый IP-адрес. Современные протоколы, включается одной кнопкой.",
        images: ["/og-image.png"]
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1
        }
    },
    icons: {
        icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
        apple: [{ url: "/icon.svg" }]
    },
    manifest: "/manifest.webmanifest"
};

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    themeColor: "#060606",
    colorScheme: "dark"
};

// Decide before first paint so the header and cookie notice never flash over the logo.
const INTRO_SCRIPT = `(function(){
    if (location.pathname !== "/" || location.hash || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
        if (sessionStorage.getItem("arionIntro")) return;
        sessionStorage.setItem("arionIntro","1");
    } catch {}
    document.documentElement.classList.add("show-intro");
    var events = ["keydown","pointerdown","wheel","pagehide"];
    function finish(){
        document.documentElement.classList.remove("show-intro");
        events.forEach(function(event){window.removeEventListener(event,finish)});
    }
    events.forEach(function(event){window.addEventListener(event,finish,{passive:true})});
    setTimeout(finish,3400);
})();`;

const LITE_SCRIPT = `(function(){try{var h=document.documentElement,n=navigator;if((n.connection&&n.connection.saveData)||n.deviceMemory<=2||(n.hardwareConcurrency<=4&&matchMedia("(pointer:coarse)").matches)){h.classList.add("lite");window.__lite=1}}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    const jsonLd = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Organization",
                "@id": `${SITE_URL}/#organization`,
                name: SITE_NAME,
                url: SITE_URL,
                logo: `${SITE_URL}/icon.svg`
            },
            {
                "@type": "WebSite",
                "@id": `${SITE_URL}/#website`,
                url: SITE_URL,
                name: SITE_NAME,
                inLanguage: "ru-RU",
                publisher: { "@id": `${SITE_URL}/#organization` }
            }
        ]
    };

    return (
        <html lang="ru" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
            <body>
                <script dangerouslySetInnerHTML={{ __html: LITE_SCRIPT + INTRO_SCRIPT }} />
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
                />
                {children}
                <CookieNotice />
            </body>
        </html>
    );
}
