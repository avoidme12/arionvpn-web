"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { CSSProperties } from "react";
import type { PlansData } from "@/lib/plans";

const RUB = (n: number) => `${Math.round(n).toLocaleString("ru-RU")} ₽`;

function pluralDevices(n: number) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return "устройство";
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return "устройства";
    return "устройств";
}

export default function Pricing({ data, heading = true }: { data: PlansData; heading?: boolean }) {
    const [devices, setDevices] = useState(3);
    const [periodId, setPeriodId] = useState(data.periods[0]?.id || "1m");

    const fitTier = devices <= 2 ? "solo" : devices <= 4 ? "duo" : "family";

    const cards = useMemo(
        () =>
            data.tiers.map(tier => {
                const plan = data.plans[`${tier.id}_${periodId}`];
                return { tier, plan };
            }),
        [data, periodId]
    );

    const period = data.periods.find(p => p.id === periodId) || data.periods[0];
    const periodLabelShort = (p: { months: number }) => `${p.months} мес`;

    return (
        <section className={heading ? "pricing" : "pricing"} id="price" aria-label="Тарифы ArionVPN">
            <div className="ghost" aria-hidden="true">
                ORBIT
            </div>
            {heading && (
                <>
                    <h2 className="rv sr">Тарифы по числу устройств</h2>
                    <p className="rv sr">Чем дольше срок, тем дешевле месяц.</p>
                </>
            )}
            <div className="pick sr">
                <label htmlFor="dev">Сколько у вас устройств?</label>
                <div className="pr">
                    <input
                        type="range"
                        id="dev"
                        min={1}
                        max={6}
                        value={devices}
                        onChange={e => setDevices(Number(e.target.value))}
                        style={{ "--p": `${((devices - 1) / 5) * 100}%` } as CSSProperties}
                        aria-valuetext={`${devices} ${pluralDevices(devices)}`}
                    />
                    <output id="devo" htmlFor="dev">
                        {devices} {pluralDevices(devices)}
                    </output>
                </div>
            </div>
            <div className="periods rv sr" role="group" aria-label="Срок подписки">
                {data.periods.map(p => (
                    <button
                        key={p.id}
                        type="button"
                        data-m={p.months}
                        aria-pressed={p.id === periodId}
                        onClick={() => setPeriodId(p.id)}
                    >
                        {periodLabelShort(p)}
                    </button>
                ))}
            </div>
            <div className="plans rv sr">
                {cards.map(({ tier, plan }) => {
                    if (!plan) return null;
                    const best = tier.popular;
                    return (
                        <div
                            key={tier.id}
                            className={`plan${best ? " best" : ""}${tier.id === fitTier ? " fit" : ""}`}
                            data-tier={tier.id}
                        >
                            <h3>{tier.name}</h3>
                            <p>{tier.devices} {pluralDevices(tier.devices)}</p>
                            <div className="price">
                                {RUB(plan.perMonth)} <small>в месяц</small>
                            </div>
                            <p className="total">
                                {RUB(plan.price)} за {period.months} мес
                            </p>
                            <Link className={`btn${best ? "" : " alt"}`} href={`/login?plan=${plan.id}`}>
                                Выбрать «{tier.name}»
                            </Link>
                        </div>
                    );
                })}
            </div>
            <p className="muted center" style={{ marginTop: 26, fontSize: 13 }}>
                Оплата картой, СБП и криптовалютой · Пробный период {data.trialDays ?? 3} дн. для новых аккаунтов
            </p>
        </section>
    );
}
