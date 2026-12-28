import type { Metadata } from "next";
import Questions from "@/components/Questions";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import { FAQ_ITEMS } from "@/lib/faq";

export const metadata: Metadata = {
    title: "Частые вопросы",
    description:
        "Ответы на вопросы об ArionVPN: подключение, тарифы и устройства, протоколы VLESS Reality и Hysteria2, оплата и безопасность.",
    alternates: { canonical: "/faq" }
};

export default function FaqPage() {
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: FAQ_ITEMS.map(item => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a }
        }))
    };

    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <SiteNav />
            <main id="top">
                <div className="wrap">
                    <Questions standalone />
                </div>
            </main>
            <SiteFooter />
        </>
    );
}
