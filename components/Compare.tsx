"use client";

import { useState } from "react";
import OrbitModel from "./OrbitModel";

const views = [
    {
        name: "Провайдер",
        direct: "Может определить, какие сайты вы открываете.",
        vpn: "Видит подключение к VPN, но не адреса сайтов.",
        icon: <path d="M3 9a14 14 0 0 1 18 0M6 13a9 9 0 0 1 12 0m-9 4a4.5 4.5 0 0 1 6 0M12 20h.01" />
    },
    {
        name: "Владелец Wi-Fi",
        direct: "Может читать незашифрованные данные.",
        vpn: "Видит устройство, но не содержимое туннеля.",
        icon: <><rect x="3" y="12" width="18" height="8" rx="2"/><path d="M6 12V4m12 8V4M7 16h.01m4 0h.01M15 16h2"/></>
    },
    {
        name: "Сайт",
        direct: "Видит ваш публичный IP и примерное местоположение.",
        vpn: "Видит IP сервера ArionVPN вместо вашего.",
        icon: <><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></>
    }
];

export default function Compare() {
    const [vpn, setVpn] = useState(true);
    return (
        <section className="route" id="cmp-sec" data-vpn={vpn} aria-labelledby="route-title">
            <div className="route-head">
                <h2 id="route-title">Что меняет VPN</h2>
                <div className="route-choice" role="group" aria-label="Сравнить подключение">
                    <button type="button" aria-pressed={!vpn} onClick={() => setVpn(false)}>Без VPN</button>
                    <button type="button" aria-pressed={vpn} onClick={() => setVpn(true)}>С ArionVPN</button>
                </div>
            </div>
            <figure>
                <OrbitModel kind="tunnel" />
                <figcaption>
                    <span>Устройство</span>
                    <span>{vpn ? "Сервер ArionVPN" : "Напрямую"}</span>
                    <span>Сайт</span>
                </figcaption>
            </figure>
            <dl aria-live="polite">
                {views.map(view => (
                    <div key={view.name}>
                        <dt>
                            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">{view.icon}</svg>
                            {view.name}
                        </dt>
                        <dd>
                            <span aria-hidden={!vpn}>{view.vpn}</span>
                            <span aria-hidden={vpn}>{view.direct}</span>
                        </dd>
                    </div>
                ))}
            </dl>
        </section>
    );
}
