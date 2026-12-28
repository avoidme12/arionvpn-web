import type { Metadata } from "next";
import Link from "next/link";
import Questions from "@/components/Questions";
import "./landing.css";

import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import OrbitModel from "@/components/OrbitModel";
import Intro from "@/components/Intro";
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
        "ArionVPN скрывает ваш IP от сайтов и шифрует трафик в открытых сетях Wi‑Fi. Протоколы VLESS + Reality, gRPC, XHTTP и Hysteria2. После настройки VPN включается одной кнопкой.",
    alternates: { canonical: "/" }
};

const STATS = [
    { b: "4", s: "режима VPN" },
    { b: "1 клик", s: "после настройки" },
    { b: "до 6", s: "устройств" },
    { b: "3 слоя", s: "защиты" }
];

const PROTOCOLS = [
    {
        b: "VLESS + Reality",
        s: "Для большинства сетей. Соединение выглядит как обычное подключение к сайту по TLS."
    },
    {
        b: "gRPC",
        s: "Для сетей с фильтрацией. Передаёт несколько потоков через одно соединение HTTP/2."
    },
    {
        b: "XHTTP",
        s: "Если другие способы не работают, попробуйте передачу данных через HTTP-запросы."
    },
    {
        b: "Hysteria2",
        s: "Для нестабильной мобильной сети с потерями пакетов. Использует QUIC поверх UDP."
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

            <Intro />
            <SiteNav />

            <main id="top" className="landing">
                <div className="wrap">
                    <section className="hero">
                        <div className="rv">
                            <h1>Уйдите в тень.<br /><span>Интернет останется.</span></h1>
                            <p>
                                ArionVPN скрывает ваш IP от сайтов и шифрует трафик в открытых сетях Wi‑Fi.
                                После настройки VPN включается одной кнопкой.
                            </p>
                            <a className="btn" href="#price">
                                Выбрать тариф
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                                    <path d="M3 12h17m-7-7 7 7-7 7" />
                                </svg>
                            </a>
                            <Link className="setup-link" href="/connect">Как подключить</Link>
                        </div>
                        <Globe />
                    </section>

                    <section className="stats" aria-label="ArionVPN в цифрах">
                        {STATS.map(s => (
                            <div className="stat" key={s.s}>
                                <b>{s.b}</b>
                                <span>{s.s}</span>
                            </div>
                        ))}
                    </section>

                    <section id="how">
                        <OrbitModel kind="core" />
                        <div className="rv">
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
                        <div className="rv">
                            <h2>Как выбрать способ подключения</h2>
                            <p>Начните с VLESS + Reality. Если соединение прерывается, попробуйте другой протокол или транспорт.</p>
                            <OrbitModel kind="satellite" />
                        </div>
                        <ul className="rv">
                            {PROTOCOLS.map(p => (
                                <li key={p.b}>
                                    <b>{p.b}</b>
                                    <span>{p.s}</span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <Pricing data={plans} />

                    <Questions />

                    <section className="cta">
                        <h2>Попробуйте ArionVPN</h2>
                        <p>Новым пользователям — {plans.trialDays ?? 3} дня на {plans.trialDeviceLimit ?? 2} устройства без привязки карты.</p>
                        <Link className="btn" href="/login?mode=register">Создать аккаунт</Link>
                    </section>
                </div>
            </main>

            <div className="lunar-footer">
                <OrbitModel kind="horizon" />
                <SiteFooter />
            </div>
        </>
    );
}
