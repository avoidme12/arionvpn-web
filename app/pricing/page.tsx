import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import Pricing from "@/components/Pricing";
import { getPlansServer } from "@/lib/plans";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
    title: "Тарифы и цены",
    description:
        "Тарифы ArionVPN: «Старт» на 2 устройства от 150 ₽/мес, «Комфорт» на 4 устройства от 250 ₽/мес, «Семья» на 6 устройств от 350 ₽/мес. Оплата картой, СБП и криптовалютой.",
    alternates: { canonical: "/pricing" }
};

export default async function PricingPage() {
    const plans = await getPlansServer();
    const offers = Object.values(plans.plans).map(p => ({
        "@type": "Offer",
        name: p.label,
        price: String(p.price),
        priceCurrency: "RUB",
        url: `${SITE_URL}/login?plan=${p.id}`,
        availability: "https://schema.org/InStock"
    }));
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "OfferCatalog",
        name: "Тарифы ArionVPN",
        url: `${SITE_URL}/pricing`,
        itemListElement: offers
    };

    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
            <SiteNav />
            <main id="top">
                <div className="wrap">
                    <div className="page-hero">
                        <div className="eyebrow">ТАРИФЫ</div>
                        <h1>Один VPN — до 6 устройств</h1>
                        <p>
                            Выберите количество устройств и срок подписки. Чем дольше период — тем ниже цена месяца.
                            Новым аккаунтам доступен пробный период {plans.trialDays ?? 3} дня.
                        </p>
                    </div>
                    <Pricing data={plans} heading={false} />
                </div>
            </main>
            <SiteFooter />
        </>
    );
}
