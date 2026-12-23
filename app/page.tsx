import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Link from "next/link";

import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import Globe from "@/components/Globe";
import Compare from "@/components/Compare";
import Pricing from "@/components/Pricing";
import { FAQ_ITEMS } from "@/lib/faq";
import { getPlansServer } from "@/lib/plans";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
    title: {
        absolute: "ArionVPN — ваш трафик остаётся вашим"
    },
    description:
        "ArionVPN шифрует соединение и скрывает ваш IP-адрес от сайтов и владельцев Wi-Fi. Протоколы VLESS + Reality, gRPC, XHTTP и Hysteria2. Включается одной кнопкой.",
    alternates: { canonical: "/" }
};

const STATS = [
    { b: "4", s: "протокола", d: ".08s" },
    { b: "1 клик", s: "до подключения", d: ".16s" },
    { b: "до 6", s: "устройств", d: ".24s" },
    { b: "3 слоя", s: "защиты", d: ".32s" }
];

const PROTOCOLS = [
    {
        b: "VLESS + Reality",
        s: "Лёгкий протокол. Reality защищает соединение так, что оно похоже на обычное TLS-подключение к сайту."
    },
    {
        b: "gRPC",
        s: "Транспорт поверх HTTP/2: много потоков внутри одного соединения."
    },
    {
        b: "XHTTP",
        s: "Транспорт, передающий данные обычными HTTP-запросами."
    },
    {
        b: "Hysteria2",
        s: "Работает поверх QUIC (UDP). Хорош в мобильных и нестабильных сетях с потерями."
    }
];

export default async function HomePage() {
    const plans = await getPlansServer();
    const minPrice = Math.min(...Object.values(plans.plans).map(p => p.price));

    const softwareLd = {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        name: "ArionVPN",
        operatingSystem: "Windows, Android, iOS, macOS, Linux",
        applicationCategory: "NetworkingApplication",
        description:
            "VPN-сервис на протоколах VLESS + Reality, gRPC, XHTTP и Hysteria2. Шифрует трафик и скрывает IP-адрес.",
        url: SITE_URL,
        offers: {
            "@type": "AggregateOffer",
            priceCurrency: "RUB",
            lowPrice: String(minPrice),
            highPrice: String(Math.max(...Object.values(plans.plans).map(p => p.price))),
            offerCount: Object.keys(plans.plans).length
        }
    };

    const faqLd = {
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
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareLd) }} />
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd) }} />

            <div id="intro" aria-hidden="true">
                <svg viewBox="0 0 64 64">
                    <path d="M32 10 52 54H41L32 31 23 54H12Z" />
                </svg>
            </div>

            <SiteNav />

            <main id="top">
                <div className="wrap">
                    <section className="hero">
                        <div className="ghost" aria-hidden="true">
                            ARION
                        </div>
                        <div className="rv">
                            <h1>Уйдите в тень. Интернет останется.</h1>
                            <p>
                                ArionVPN шифрует соединение и скрывает ваш IP-адрес от сайтов и владельцев Wi-Fi.
                                Включается одной кнопкой.
                            </p>
                            <a className="btn" href="#price">
                                Выбрать тариф
                            </a>
                        </div>
                        <Globe />
                    </section>

                    <section className="stats" aria-label="ArionVPN в цифрах">
                        {STATS.map(s => (
                            <div className="stat glass sr" key={s.s} style={{ "--d": s.d } as CSSProperties}>
                                <b>{s.b}</b>
                                <span>{s.s}</span>
                            </div>
                        ))}
                    </section>

                    <section id="how">
                        <div className="ghost" aria-hidden="true">
                            CIPHER
                        </div>
                        <div className="layers rv" aria-hidden="true">
                            <div className="stack">
                                <div style={{ "--z": "-80px" } as CSSProperties}>ваши данные</div>
                                <div style={{ "--z": "0px" } as CSSProperties}>шифрование</div>
                                <div style={{ "--z": "80px" } as CSSProperties}>туннель</div>
                            </div>
                        </div>
                        <div className="rv sr">
                            <h2>Три слоя между вами и чужими глазами</h2>
                            <ul>
                                <li>
                                    <b>Данные шифруются на устройстве</b>
                                    <span>Ещё до того, как покинут телефон или ноутбук.</span>
                                </li>
                                <li>
                                    <b>Идут по закрытому туннелю</b>
                                    <span>Провайдер видит соединение с сервером, но не содержимое.</span>
                                </li>
                                <li>
                                    <b>Выходят с другого IP</b>
                                    <span>Сайт видит адрес сервера вместо вашего.</span>
                                </li>
                            </ul>
                        </div>
                    </section>

                    <Compare />

                    <section id="tech">
                        <div className="ghost" aria-hidden="true">
                            REALITY
                        </div>
                        <div className="rv sr">
                            <h2>На чём работает ArionVPN</h2>
                            <p>Современные протоколы и транспорты для разных сетей и условий.</p>
                        </div>
                        <ul className="rv sr">
                            {PROTOCOLS.map((p, i) => (
                                <li key={p.b} className="sr" style={{ "--d": `${i * 0.08}s` } as CSSProperties}>
                                    <b>{p.b}</b>
                                    <span>{p.s}</span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <Pricing data={plans} />

                    <section className="faq" id="faq">
                        <div className="ghost" aria-hidden="true">
                            ASK
                        </div>
                        <h2 className="sr">Частые вопросы</h2>
                        {FAQ_ITEMS.map(item => (
                            <details className="sr" key={item.q}>
                                <summary>{item.q}</summary>
                                <p>{item.a}</p>
                            </details>
                        ))}
                    </section>

                    <section className="cta sr">
                        <h2>Уйдите в тень. Интернет останется.</h2>
                        <p>Выберите тариф и включите ArionVPN одной кнопкой.</p>
                        <a className="btn" href="#price">
                            Выбрать тариф
                        </a>
                    </section>
                </div>
            </main>

            <SiteFooter />
        </>
    );
}
