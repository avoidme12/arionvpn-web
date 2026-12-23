import type { Metadata } from "next";
import Link from "next/link";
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
                    <div className="page-hero">
                        <div className="eyebrow">ВОПРОСЫ И ОТВЕТЫ</div>
                        <h1>Частые вопросы об ArionVPN</h1>
                        <p>Коротко о подключении, тарифах, оплате и технологиях.</p>
                    </div>
                    <div className="faq" style={{ marginTop: 10 }}>
                        {FAQ_ITEMS.map(item => (
                            <details className="sr" key={item.q}>
                                <summary>{item.q}</summary>
                                <p>{item.a}</p>
                            </details>
                        ))}
                    </div>
                    <p className="center muted" style={{ margin: "36px 0 80px", fontSize: 15 }}>
                        Не нашли ответ? Напишите в поддержку в <Link className="link-muted" href="/dashboard">личном кабинете</Link> или в Telegram-боте.
                    </p>
                </div>
            </main>
            <SiteFooter />
        </>
    );
}
