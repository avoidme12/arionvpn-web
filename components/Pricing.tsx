"use client";

import Link from "next/link";
import { useState } from "react";
import { RUB, type PlansData, type Plan } from "@/lib/plans";

export default function Pricing({ data, heading = true, initialPlan, initialDevices }: {
    data: PlansData; heading?: boolean; initialPlan?: Plan; initialDevices?: number;
}) {
    const tiers = [...data.tiers].sort((a,b) => a.devices-b.devices);
    const max = tiers.at(-1)?.devices ?? 6;
    const [devices, setDevices] = useState(initialDevices ?? initialPlan?.devices ?? Math.min(3,max));
    const [period, setPeriod] = useState(initialPlan?.period ?? data.periods[0]?.id);
    const plans = tiers.map(t => data.plans[`${t.id}_${period}`]).filter(Boolean);
    const fit = plans.find(plan => plan.devices >= devices);
    const Title = heading ? "h2" : "h1";
    const Sub = heading ? "h3" : "h2";

    return (
        <section className="tariffs" id="price" aria-labelledby="tariff-title">
            <Title id="tariff-title">Тарифы и цены</Title>
            <div className="tariff-layout">
                <div className="tariff-controls">
                    <fieldset>
                        <legend>Сколько устройств подключите?</legend>
                        <div className="choices">
                            {Array.from({length:max},(_,i) => i+1).map(n =>
                                <button type="button" key={n} aria-pressed={n===devices} onClick={()=>setDevices(n)}>{n}</button>
                            )}
                        </div>
                    </fieldset>
                    <fieldset>
                        <legend>Срок подписки</legend>
                        <div className="choices">
                            {data.periods.map(p =>
                                <button type="button" key={p.id} aria-pressed={period===p.id}
                                    onClick={()=>setPeriod(p.id)}>{p.months} мес.</button>
                            )}
                        </div>
                    </fieldset>
                    <p>Чем дольше подписка, тем ниже цена за месяц.</p>
                </div>
                {fit ? (
                    <div className="quote">
                        <div aria-live="polite" aria-atomic="true">
                            <div className="quote-head"><Sub>{fit.tierName}</Sub><span>До {fit.devices} устройств</span></div>
                            <div className="quote-sum">{RUB(fit.price)} <span>за {fit.periodLabel}</span></div>
                            <p>{fit.months > 1 ? `${RUB(fit.perMonth)} в месяц при оплате за весь срок` : "Оплата за один месяц"}</p>
                        </div>
                        <Link className="btn block" href={`/login?plan=${fit.id}${devices !== fit.devices ? "&devices="+devices : ""}`}>Выбрать «{fit.tierName}»</Link>
                    </div>
                ) : <p role="status">Для этого срока нет подходящего тарифа. Выберите другой срок.</p>}
            </div>
            <div className="rate-list">
                <Sub>Сравнение тарифов</Sub>
                {plans.map(plan=>(
                    <div className="rate-row" key={plan.id} data-fit={plan.id===fit?.id}>
                        <b>{plan.tierName}</b>
                        <span>До {plan.devices} устройств</span>
                        <span>{RUB(plan.price)} за {plan.periodLabel}</span>
                        {plan.devices < devices ? <span className="rate-limit">Не хватает мест</span> : plan.id===fit?.id ? <strong>Подходит вам</strong> :
                            <Link href={`/login?plan=${plan.id}`} aria-label={`Выбрать тариф ${plan.tierName} на ${plan.devices} устр.`}>Выбрать</Link>}
                    </div>
                ))}
            </div>
            <p className="payment-note">Оплата картой, через СБП или криптовалютой. Новым пользователям — {data.trialDays ?? 3} дня бесплатно на {data.trialDeviceLimit ?? 2} устройства. <Link href="/login?mode=register">Попробовать</Link></p>
        </section>
    );
}
