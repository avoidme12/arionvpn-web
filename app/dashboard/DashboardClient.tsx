"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import QRCode from "qrcode";

import type { PlansData } from "@/lib/plans";
import { FALLBACK_PLANS } from "@/lib/plans";
import ArionLogo from "@/components/ArionLogo";

type Device = { name: string; platform: string; updatedAt: string | null };

type MeResponse = {
    user: {
        id: number;
        username: string | null;
        email: string | null;
        telegram_id: number | null;
        telegram_username: string | null;
        platform: string;
        referral_code: string | null;
        referrals_count: number;
        created_at: string;
    };
    subscription: {
        active: boolean;
        status: string;
        daysLeft: number;
        expireDate: string;
        deviceLimit: number;
        deviceCount: number;
        devices: Device[];
        trafficUsedBytes: number;
        subscriptionUrl: string | null;
        happLink: string | null;
        currentPlan: string | null;
        plan: { id: string; label: string; tierName: string; periodLabel: string; devices: number; price: number } | null;
        remnawaveStatus: string | null;
        remnawaveAvailable: boolean;
        syncPending: boolean;
    };
    botUsername: string | null;
};

type TicketMessage = {
    sender: string;
    text: string;
    timestamp: string;
    fileUrl?: string;
    fileName?: string;
};

type Ticket = {
    id: string;
    status: string;
    createdAt: string;
    updatedAt: string | null;
    messages: TicketMessage[];
};

type PaymentRow = {
    provider: string;
    payment_id: string;
    plan_id: string | null;
    amount: number | null;
    status: string;
    created_at: string;
    paid_at: string | null;
};

const RUB = (n: number) => `${Math.round(n).toLocaleString("ru-RU")} ₽`;

function sleep(ms: number): Promise<void> {
    const { promise, resolve } = Promise.withResolvers<void>();
    window.setTimeout(resolve, ms);
    return promise;
}

function formatDate(iso: string | null | undefined) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" });
}

function formatGb(bytes: number) {
    const gb = (bytes || 0) / 1024 ** 3;
    return `${gb.toFixed(2)} ГБ`;
}

export default function DashboardClient() {
    const router = useRouter();
    const searchParams = useSearchParams();

    const [me, setMe] = useState<MeResponse | null>(null);
    const [plans, setPlans] = useState<PlansData>(FALLBACK_PLANS);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [toast, setToast] = useState("");
    const [qr, setQr] = useState<string | null>(null);
    const [payments, setPayments] = useState<PaymentRow[]>([]);

    const [tierId, setTierId] = useState("duo");
    const [periodId, setPeriodId] = useState("1m");
    const [payLoading, setPayLoading] = useState<string | null>(null);

    const [promoCode, setPromoCode] = useState("");
    const [promoLoading, setPromoLoading] = useState(false);

    const [syncCode, setSyncCode] = useState("");
    const [syncExpires, setSyncExpires] = useState<number | null>(null);

    const [tickets, setTickets] = useState<Ticket[]>([]);
    const [ticketText, setTicketText] = useState("");
    const [ticketBusy, setTicketBusy] = useState(false);
    const [replyTicketId, setReplyTicketId] = useState<string | null>(null);
    const [replyText, setReplyText] = useState("");
    const [ticketsLoaded, setTicketsLoaded] = useState(false);

    const paymentChecked = useRef(false);
    const toastTimer = useRef<number | null>(null);

    const showToast = useCallback((text: string) => {
        setToast(text);
        window.clearTimeout(toastTimer.current ?? undefined);
        toastTimer.current = window.setTimeout(() => setToast(""), 4000);
    }, []);

    useEffect(() => {
        return () => {
            window.clearTimeout(toastTimer.current ?? undefined);
        };
    }, []);

    const api = useCallback(async (url: string, init?: RequestInit) => {
        const res = await fetch(url, { credentials: "include", ...init });
        const data = await res.json().catch(() => ({}));
        if (res.status === 401) {
            const plan = new URLSearchParams(window.location.search).get("plan");
            router.replace(plan && /^[a-z]+_[0-9]+m$/.test(plan) ? `/login?plan=${plan}` : "/login");
            throw new Error("Требуется авторизация");
        }
        if (!res.ok) throw new Error(data.error || `Ошибка ${res.status}`);
        return data;
    }, [router]);

    const loadMe = useCallback(async () => {
        const data = (await api("/api/web/me")) as MeResponse;
        setMe(data);
        return data;
    }, [api]);

    const loadTickets = useCallback(async () => {
        try {
            const data = await api("/api/web/tickets");
            setTickets(data.tickets || []);
            setTicketsLoaded(true);
        } catch (e) {
            // ignore on initial
        }
    }, [api]);

    const loadPayments = useCallback(async () => {
        try {
            const data = await api("/api/web/payments");
            setPayments(data.payments || []);
            return data.payments as PaymentRow[];
        } catch {
            return [];
        }
    }, [api]);

    // Первичная загрузка
    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                const [meData, plansRes] = await Promise.all([
                    api("/api/web/me") as Promise<MeResponse>,
                    fetch("/api/web/plans").then(r => (r.ok ? r.json() : FALLBACK_PLANS)).catch(() => FALLBACK_PLANS) as Promise<PlansData>
                ]);
                if (!alive) return;
                setMe(meData);
                setPlans(plansRes);
                loadTickets();
                loadPayments();

                const planParam = searchParams.get("plan");
                if (planParam && /^[a-z]+_[0-9]+m$/.test(planParam)) {
                    const [tier, period] = planParam.split("_");
                    if (plansRes.tiers.some(t => t.id === tier)) setTierId(tier);
                    if (plansRes.periods.some(p => p.id === period)) setPeriodId(period);
                }
            } catch (e) {
                if (alive && !(e instanceof Error && e.message === "Требуется авторизация")) {
                    setError(e instanceof Error ? e.message : "Не удалось загрузить кабинет");
                }
            } finally {
                if (alive) setLoading(false);
            }
        })();
        return () => {
            alive = false;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [api]);

    // QR-код подписки
    const subUrl = me?.subscription.subscriptionUrl || null;
    useEffect(() => {
        if (!subUrl) {
            setQr(null);
            return;
        }
        let alive = true;
        QRCode.toDataURL(subUrl, {
            width: 336,
            margin: 1,
            color: { dark: "#000000", light: "#ffffff" }
        })
            .then(url => {
                if (alive) setQr(url);
            })
            .catch(() => {});
        return () => {
            alive = false;
        };
    }, [subUrl]);

    // Возврат после оплаты: проверяем последний платёж
    useEffect(() => {
        if (paymentChecked.current) return;
        if (searchParams.get("payment") !== "success") return;
        if (!me) return;
        paymentChecked.current = true;
        (async () => {
            showToast("Проверяем оплату…");
            const rows = await loadPayments();
            const pending = rows.find(r => r.status === "pending") || rows[0];
            if (!pending) return;
            for (let attempt = 0; attempt < 5; attempt++) {
                try {
                    const res = await api(`/api/web/payments/${pending.provider}/${encodeURIComponent(pending.payment_id)}`);
                    if (res.paid) {
                        showToast("Оплата получена! Подписка продлена.");
                        await loadMe();
                        await loadPayments();
                        router.replace("/dashboard");
                        return;
                    }
                } catch (e) {
                    // продолжаем опрос
                }
                await sleep(2500);
            }
            showToast("Платёж пока не подтверждён. Если вы оплатили — обновите страницу через минуту.");
            await loadPayments();
        })();
    }, [api, loadMe, loadPayments, loadPayments, me, router, searchParams, showToast]);

    const plan = useMemo(() => {
        return plans.plans[`${tierId}_${periodId}`] || null;
    }, [plans, tierId, periodId]);

    const handleCopy = async (text: string, label = "Скопировано") => {
        try {
            await navigator.clipboard.writeText(text);
            showToast(label);
        } catch {
            showToast("Не удалось скопировать — выделите текст вручную");
        }
    };

    const refresh = async () => {
        try {
            await loadMe();
            await loadPayments();
        } catch (e) {
            showToast(e instanceof Error ? e.message : "Ошибка обновления");
        }
    };

    const resetDevices = async () => {
        if (!window.confirm("Сбросить все устройства? Каждому придётся подключиться заново.")) return;
        try {
            await api("/api/web/me/devices/reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
            showToast("Устройства сброшены");
            await loadMe();
        } catch (e) {
            showToast(e instanceof Error ? e.message : "Ошибка сброса устройств");
        }
    };

    const applyPromo = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!promoCode.trim() || promoLoading) return;
        setPromoLoading(true);
        try {
            const res = await api("/api/web/me/promo", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ code: promoCode.trim() })
            });
            showToast(res.message || "Промокод активирован");
            setPromoCode("");
            await loadMe();
        } catch (err) {
            showToast(err instanceof Error ? err.message : "Не удалось активировать код");
        } finally {
            setPromoLoading(false);
        }
    };

    const createSyncCode = async () => {
        try {
            const res = await api("/api/web/me/sync-code", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
            setSyncCode(res.code);
            setSyncExpires(res.expiresAt);
            showToast("Код создан — отправьте его боту командой /sync");
        } catch (e) {
            showToast(e instanceof Error ? e.message : "Ошибка создания кода");
        }
    };

    const startPayment = async (provider: "yookassa" | "cryptobot") => {
        if (!plan || payLoading) return;
        setPayLoading(provider);
        try {
            const res = await api("/api/web/payments/create", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ planId: plan.id, provider })
            });
            if (res.paymentUrl) {
                window.location.href = res.paymentUrl;
            } else {
                showToast("Платёж создан, но ссылка на оплату не получена. Напишите в поддержку.");
                await loadPayments();
            }
        } catch (e) {
            showToast(e instanceof Error ? e.message : "Не удалось создать платёж");
        } finally {
            setPayLoading(null);
        }
    };

    const createTicket = async (e: React.FormEvent) => {
        e.preventDefault();
        const text = ticketText.trim();
        if (!text || ticketBusy) return;
        setTicketBusy(true);
        try {
            const fd = new FormData();
            fd.append("message", text);
            const res = await api("/api/web/tickets", { method: "POST", body: fd });
            setTicketText("");
            showToast(`Обращение ${res.ticketId} создано`);
            await loadTickets();
        } catch (err) {
            showToast(err instanceof Error ? err.message : "Ошибка создания обращения");
        } finally {
            setTicketBusy(false);
        }
    };

    const replyTicket = async (id: string) => {
        const text = replyText.trim();
        if (!text || ticketBusy) return;
        setTicketBusy(true);
        try {
            const fd = new FormData();
            fd.append("message", text);
            await api(`/api/web/tickets/${encodeURIComponent(id)}/reply`, { method: "POST", body: fd });
            setReplyText("");
            setReplyTicketId(null);
            await loadTickets();
        } catch (err) {
            showToast(err instanceof Error ? err.message : "Ошибка отправки");
        } finally {
            setTicketBusy(false);
        }
    };

    const closeTicket = async (id: string) => {
        try {
            await api(`/api/web/tickets/${encodeURIComponent(id)}/close`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
            await loadTickets();
        } catch (err) {
            showToast(err instanceof Error ? err.message : "Ошибка закрытия");
        }
    };

    const logout = async () => {
        try {
            await fetch("/api/web/logout", { method: "POST", credentials: "include" });
        } catch (e) {
            // ignore
        }
        router.push("/login");
        router.refresh();
    };

    if (loading) {
        return (
            <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
                <div className="mono muted">Загружаем кабинет…</div>
            </div>
        );
    }

    if (error || !me) {
        return (
            <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 24 }}>
                <div className="card glass-card" style={{ maxWidth: 520, textAlign: "center" }}>
                    <h1 className="sec-title">Не удалось открыть кабинет</h1>
                    {error ? (
                        <>
                            <p role="alert" style={{ margin: "10px 0 20px" }}>Не удалось получить данные с сервера. Попробуйте загрузить кабинет ещё раз.</p>
                            <button type="button" className="btn" onClick={() => window.location.reload()}>Повторить</button>
                        </>
                    ) : (
                        <>
                            <p style={{ margin: "10px 0 20px" }}>Сессия завершена.</p>
                            <Link className="btn" href="/login">Войти заново</Link>
                        </>
                    )}
                </div>
            </div>
        );
    }

    const sub = me.subscription;
    const user = me.user;
    const displayName = user.username || user.email || "Аккаунт";
    const initial = displayName.slice(0, 1).toUpperCase();
    const botUsername = me.botUsername || "";
    const referralLink = botUsername && user.referral_code ? `https://t.me/${botUsername}?start=${user.id}` : "";
    const payEnabled = Boolean(plans.payments && (plans.payments.yookassa || plans.payments.cryptobot));

    return (
        <>
            <div className="wrap">
                <header className="dash-head">
                    <div className="dash-user">
                        <Link href="/" className="logo logo-mark" aria-label="ArionVPN — на главную" style={{ textDecoration: "none" }}>
                            <ArionLogo />
                        </Link>
                        <div className="avatar" aria-hidden="true">{initial}</div>
                        <div>
                            <div style={{ font: "600 17px var(--h)" }}>{displayName}</div>
                            <div className="mono muted">{user.email || (user.telegram_id ? `Telegram ID ${user.telegram_id}` : "Аккаунт ArionVPN")}</div>
                        </div>
                    </div>
                    <div className="row-actions" style={{ marginTop: 0 }}>
                        <button type="button" className="btn alt sm" onClick={refresh}>Обновить</button>
                        <button type="button" className="btn alt sm" onClick={logout}>Выйти</button>
                    </div>
                </header>

                <h1 className="dash-title">Личный кабинет</h1>
                <div className="dash-grid">
                    <div className="dash-col">
                        <section className="card glass-card">
                            <div className="card-head">
                                <div>
                                    <h2>Подписка</h2>
                                    <p className="muted" style={{ fontSize: 14 }}>Ваш доступ к ArionVPN</p>
                                </div>
                                <span className={`badge ${sub.active ? "ok" : "exp"}`}>
                                    <span className="dot" aria-hidden="true" />
                                    {sub.active ? "Активна" : "Истекла"}
                                </span>
                            </div>

                            <div className="kv-grid">
                                <div className="kv">
                                    <b>{sub.daysLeft} дн.</b>
                                    <span>Осталось</span>
                                </div>
                                <div className="kv">
                                    <b style={{ fontSize: 17 }}>{formatDate(sub.expireDate)}</b>
                                    <span>Действует до</span>
                                </div>
                                <div className="kv">
                                    <b>{sub.plan ? sub.plan.tierName : "Пробный"}</b>
                                    <span>Тариф</span>
                                </div>
                                <div className="kv">
                                    <b>{sub.deviceCount}/{sub.deviceLimit}</b>
                                    <span>Устройства</span>
                                </div>
                            </div>

                            <div className="divider" />

                            {sub.subscriptionUrl ? (
                                <>
                                    <label className="label" htmlFor="sub-url">Ссылка подписки</label>
                                    <div className="sub-link">
                                        <code id="sub-url">{sub.subscriptionUrl}</code>
                                        <button type="button" className="btn sm alt" onClick={() => handleCopy(sub.subscriptionUrl!, "Ссылка скопирована")}>
                                            Копировать
                                        </button>
                                    </div>
                                    <div className="row-actions">
                                        {sub.happLink ? (
                                            <a className="btn sm" href={sub.happLink}>
                                                Открыть в Happ
                                            </a>
                                        ) : null}
                                        <Link className="btn sm alt" href={`/connect?u=${encodeURIComponent(sub.subscriptionUrl)}`}>
                                            Как подключиться
                                        </Link>
                                    </div>
                                    {qr ? (
                                        <div style={{ display: "flex", gap: 20, alignItems: "center", marginTop: 18, flexWrap: "wrap" }}>
                                            <div className="qr-box">
                                                {/* QR генерируется локально из ссылки подписки */}
                                                <img src={qr} alt="QR-код ссылки подписки ArionVPN" width={168} height={168} />
                                            </div>
                                            <p className="muted" style={{ fontSize: 13, maxWidth: 260 }}>
                                                Отсканируйте QR-код в приложении Happ или вставьте ссылку подписки вручную.
                                                {sub.syncPending ? " Профиль синхронизируется с панелью — обновите через минуту." : ""}
                                            </p>
                                        </div>
                                    ) : null}
                                </>
                            ) : (
                                <p className="muted">
                                    Профиль ещё создаётся на сервере. Нажмите «Обновить» через несколько секунд или напишите в поддержку.
                                </p>
                            )}

                            <div className="divider" />
                            <p className="muted" style={{ fontSize: 13 }}>
                                Трафик за период: <b style={{ color: "#fff" }}>{formatGb(sub.trafficUsedBytes)}</b>
                                {sub.plan ? ` · Тариф «${sub.plan.label}»` : ""}
                            </p>
                        </section>

                        <section className="card glass-card" id="pay">
                            <div className="card-head">
                                <div>
                                    <h2>Продлить подписку</h2>
                                    <p className="muted" style={{ fontSize: 14 }}>Цена зависит от числа устройств и срока</p>
                                </div>
                            </div>

                            <div className="plan-mini" role="group" aria-label="Количество устройств">
                                {plans.tiers.map(t => (
                                    <button
                                        key={t.id}
                                        type="button"
                                        className="plan-opt"
                                        aria-pressed={tierId === t.id}
                                        onClick={() => setTierId(t.id)}
                                    >
                                        <b>{t.name}</b>
                                        <span>{t.devices} {t.devices === 1 ? "устройство" : t.devices < 5 ? "устройства" : "устройств"}</span>
                                    </button>
                                ))}
                            </div>

                            <div className="period-row" role="group" aria-label="Срок подписки">
                                {plans.periods.map(p => (
                                    <button
                                        key={p.id}
                                        type="button"
                                        aria-pressed={periodId === p.id}
                                        onClick={() => setPeriodId(p.id)}
                                    >
                                        {p.months} мес
                                    </button>
                                ))}
                            </div>

                            {plan ? (
                                <>
                                    <div className="pay-total">
                                        <div>
                                            <div className="muted" style={{ fontSize: 13 }}>{plan.label}</div>
                                            <div className="mono muted" style={{ fontSize: 12 }}>{plan.days} дней · {plan.devices} устр. · {RUB(plan.perMonth)}/мес</div>
                                        </div>
                                        <b><small>К оплате</small>{RUB(plan.price)}</b>
                                    </div>
                                    <div className="row-actions" style={{ marginTop: 0 }}>
                                        <button
                                            type="button"
                                            className="btn sm"
                                            onClick={() => startPayment("yookassa")}
                                            disabled={payLoading !== null || !plans.payments?.yookassa}
                                            title={!plans.payments?.yookassa ? "Оплата картой пока не подключена" : undefined}
                                        >
                                            {payLoading === "yookassa" ? "Создаём платёж…" : "Оплатить картой / СБП"}
                                        </button>
                                        <button
                                            type="button"
                                            className="btn sm alt"
                                            onClick={() => startPayment("cryptobot")}
                                            disabled={payLoading !== null || !plans.payments?.cryptobot}
                                            title={!plans.payments?.cryptobot ? "Оплата криптовалютой пока не подключена" : undefined}
                                        >
                                            {payLoading === "cryptobot" ? "Создаём счёт…" : "Оплатить криптой"}
                                        </button>
                                    </div>
                                    {!payEnabled ? (
                                        <p className="muted" style={{ fontSize: 13, marginTop: 12 }}>
                                            Онлайн-оплата ещё настраивается. Пока продлить подписку можно через поддержку.
                                        </p>
                                    ) : null}
                                </>
                            ) : (
                                <p className="muted">Тариф не выбран.</p>
                            )}

                            {payments.length > 0 ? (
                                <>
                                    <div className="divider" />
                                    <div className="mono muted" style={{ fontSize: 12, marginBottom: 8 }}>Последние платежи</div>
                                    <ul className="device-list">
                                        {payments.slice(0, 4).map(p => (
                                            <li key={`${p.provider}-${p.payment_id}`}>
                                                <span style={{ color: "#fff", fontFamily: "var(--b)", fontSize: 14 }}>
                                                    {p.plan_id ? p.plan_id.replace("_", " · ") : "Оплата"} — {p.amount ? RUB(Number(p.amount)) : "—"}
                                                </span>
                                                <span>{p.status === "succeeded" ? "оплачен" : p.status === "pending" ? "ожидает" : p.status}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </>
                            ) : null}
                        </section>
                    </div>

                    <div className="dash-col">
                        <section className="card glass-card">
                            <div className="card-head">
                                <div>
                                    <h2>Устройства</h2>
                                    <p className="muted" style={{ fontSize: 14 }}>{sub.deviceCount} из {sub.deviceLimit} слотов занято</p>
                                </div>
                            </div>
                            {sub.devices.length ? (
                                <ul className="device-list">
                                    {sub.devices.map((d, i) => (
                                        <li key={`${d.name}-${i}`}>
                                            <span style={{ color: "#fff", fontFamily: "var(--b)", fontSize: 14 }}>{d.name}</span>
                                            <span>{d.platform || formatDate(d.updatedAt)}</span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="muted" style={{ fontSize: 14 }}>Подключённых устройств пока не видно.</p>
                            )}
                            <p className="muted" style={{ fontSize: 13 }}>
                                Привязка устройств работает в Happ, v2rayTun, INCY и FlClashX. Если ваш клиент её не поддерживает (v2rayNG, v2rayN, sing-box, Streisand) — <Link href="#support">напишите в поддержку</Link>, привязку отключим.
                            </p>
                            {sub.devices.length > 0 ? (
                                <div className="row-actions">
                                    <button type="button" className="btn sm alt" onClick={resetDevices}>Сбросить все устройства</button>
                                </div>
                            ) : null}
                        </section>

                        <section className="card glass-card">
                            <div className="card-head">
                                <div>
                                    <h2>Промокод и рефералы</h2>
                                    <p className="muted" style={{ fontSize: 14 }}>Приглашайте друзей: +3 дня каждому</p>
                                </div>
                            </div>
                            <form onSubmit={applyPromo} style={{ display: "flex", gap: 8 }}>
                                <input
                                    className="input"
                                    value={promoCode}
                                    onChange={e => setPromoCode(e.target.value)}
                                    placeholder="ARION-XXXXXX"
                                    aria-label="Промокод или реферальный код"
                                />
                                <button className="btn sm" type="submit" disabled={promoLoading || !promoCode.trim()}>
                                    {promoLoading ? "…" : "Применить"}
                                </button>
                            </form>

                            <div className="divider" />
                            <p className="muted" style={{ fontSize: 13 }}>
                                Приглашено друзей: <b style={{ color: "#fff" }}>{user.referrals_count || 0}</b>
                                {user.referral_code ? <> · Ваш код: <code className="mono">{user.referral_code}</code></> : null}
                            </p>
                            {referralLink ? (
                                <div className="sub-link">
                                    <code>{referralLink}</code>
                                    <button type="button" className="btn sm alt" onClick={() => handleCopy(referralLink, "Реферальная ссылка скопирована")}>
                                        Копировать
                                    </button>
                                </div>
                            ) : botUsername ? (
                                <p className="muted" style={{ fontSize: 13 }}>Откройте бота @{botUsername}, чтобы получить реферальную ссылку.</p>
                            ) : null}

                            {!user.telegram_id ? (
                                <>
                                    <div className="divider" />
                                    <p className="muted" style={{ fontSize: 13, marginBottom: 10 }}>
                                        Привяжите Telegram, чтобы управлять подпиской в боте.
                                    </p>
                                    {syncCode ? (
                                        <div>
                                            <div className="sub-link">
                                                <code>{syncCode}</code>
                                                <button type="button" className="btn sm alt" onClick={() => handleCopy(`/sync ${syncCode}`, "Команда скопирована")}>
                                                    Копировать
                                                </button>
                                            </div>
                                            <p className="muted" style={{ fontSize: 12, marginTop: 8 }}>
                                                Отправьте боту команду <code className="mono">/sync {syncCode}</code>
                                                {syncExpires ? ` (код действует до ${new Date(syncExpires).toLocaleString("ru-RU")})` : ""}.
                                                {botUsername ? <> Бот: <a className="link-muted" href={`https://t.me/${botUsername}`} target="_blank" rel="noopener noreferrer">@{botUsername}</a></> : null}
                                            </p>
                                        </div>
                                    ) : (
                                        <button type="button" className="btn sm alt" onClick={createSyncCode}>Создать код для бота</button>
                                    )}
                                </>
                            ) : null}
                        </section>

                        <section className="card glass-card" id="support">
                            <div className="card-head">
                                <div>
                                    <h2>Поддержка</h2>
                                    <p className="muted" style={{ fontSize: 14 }}>Ответим здесь или в Telegram</p>
                                </div>
                            </div>

                            {ticketsLoaded && tickets.length === 0 ? (
                                <p className="muted" style={{ fontSize: 14, marginBottom: 10 }}>Обращений пока нет.</p>
                            ) : null}

                            {tickets.map(t => (
                                <div className="ticket" key={t.id}>
                                    <div className="ticket-head">
                                        <span>{t.id} · {formatDate(t.createdAt)}</span>
                                        <span className={`badge ${t.status === "closed" ? "exp" : "ok"}`}>
                                            {t.status === "closed" ? "закрыт" : t.status === "answered" ? "ответ есть" : "открыт"}
                                        </span>
                                    </div>
                                    {t.messages.map((m, i) => (
                                        <div className={`ticket-msg${m.sender === "admin" ? " admin" : ""}`} key={i}>
                                            <b>{m.sender === "admin" ? "Поддержка" : "Вы"}</b>
                                            {m.text}
                                            {m.fileUrl ? (
                                                <>
                                                    {" "}
                                                    <a className="link-muted" href={m.fileUrl} target="_blank" rel="noopener noreferrer">
                                                        {m.fileName || "вложение"}
                                                    </a>
                                                </>
                                            ) : null}
                                        </div>
                                    ))}
                                    {t.status !== "closed" ? (
                                        <>
                                            {replyTicketId === t.id ? (
                                                <div className="ticket-form">
                                                    <textarea
                                                        value={replyText}
                                                        onChange={e => setReplyText(e.target.value)}
                                                        placeholder="Ваш ответ…"
                                                        aria-label="Ответ в тикет"
                                                    />
                                                    <button type="button" className="btn sm" onClick={() => replyTicket(t.id)} disabled={ticketBusy || !replyText.trim()}>
                                                        Отправить
                                                    </button>
                                                    <button type="button" className="btn sm alt" onClick={() => { setReplyTicketId(null); setReplyText(""); }}>
                                                        Отмена
                                                    </button>
                                                </div>
                                            ) : (
                                                <div className="row-actions">
                                                    <button type="button" className="btn sm alt" onClick={() => { setReplyTicketId(t.id); setReplyText(""); }}>
                                                        Ответить
                                                    </button>
                                                    <button type="button" className="btn sm alt" onClick={() => closeTicket(t.id)}>
                                                        Закрыть
                                                    </button>
                                                </div>
                                            )}
                                        </>
                                    ) : null}
                                </div>
                            ))}

                            <form className="ticket-form" onSubmit={createTicket}>
                                <textarea
                                    value={ticketText}
                                    onChange={e => setTicketText(e.target.value)}
                                    placeholder="Опишите проблему…"
                                    aria-label="Новое обращение в поддержку"
                                />
                                <button className="btn sm" type="submit" disabled={ticketBusy || !ticketText.trim()}>
                                    {ticketBusy ? "…" : "Отправить"}
                                </button>
                            </form>
                            <p className="form-note">
                                Отправляя обращение, вы даёте согласие на обработку персональных данных на условиях{" "}
                                <Link href="/privacy">Политики обработки персональных данных</Link>.
                            </p>
                        </section>
                    </div>
                </div>

                <div style={{ height: 60 }} />
            </div>

            {toast ? <div className="toast" role="status">{toast}</div> : null}
        </>
    );
}
