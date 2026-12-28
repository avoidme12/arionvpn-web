"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { RUB, type Plan } from "@/lib/plans";

type Mode = "login" | "register" | "sync" | "email";

type ApiUser = { id: number; username: string | null; email: string | null; uuid: string };

function isInternalPath(value: string | null): value is string {
    return Boolean(value && value.startsWith("/") && !value.startsWith("//"));
}

export default function LoginClient({ selected, requested, trialDays, trialDevices }: {selected?: Plan; requested?: number; trialDays:number; trialDevices:number}) {
    const router = useRouter();
    const [mode, setMode] = useState<Mode>("login");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [form, setForm] = useState({
        login: "",
        username: "",
        email: "",
        password: "",
        promo: "",
        syncCode: "",
        code: ""
    });
    const [devCode, setDevCode] = useState("");
    const [codeSent, setCodeSent] = useState(false);
    const [regCodeSent, setRegCodeSent] = useState(false);
    const [regEmailVerified, setRegEmailVerified] = useState(false);
    const [emailToken, setEmailToken] = useState("");
    const [agree, setAgree] = useState(false);

    useEffect(() => {
        const m = new URLSearchParams(window.location.search).get("mode");
        if (m === "sync" || m === "register" || m === "email" || m === "login") setMode(m);
    }, []);

    const setField = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm(f => ({ ...f, [key]: e.target.value }));
    };

    const setEmailField = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm(f => ({ ...f, email: e.target.value, code: "" }));
        setCodeSent(false);
        setRegCodeSent(false);
        setRegEmailVerified(false);
        setEmailToken("");
    };

    const targetAfterAuth = () => {
        const sp = new URLSearchParams(window.location.search);
        const plan = sp.get("plan");
        if (plan && /^[a-z]+_[0-9]+m$/.test(plan)) return `/dashboard?plan=${encodeURIComponent(plan)}`;
        const next = sp.get("next");
        if (isInternalPath(next)) return next;
        return "/dashboard";
    };

    const finishAuth = (user?: ApiUser) => {
        if (user) {
            // cookie уже выставлена бэкендом; переходим в кабинет
            router.push(targetAfterAuth());
            router.refresh();
        }
    };

    const switchMode = (m: Mode) => {
        setMode(m);
        setError("");
        setMessage("");
        setDevCode("");
        setCodeSent(false);
        setRegCodeSent(false);
        setRegEmailVerified(false);
        setEmailToken("");
    };

    const postJson = async (url: string, body: Record<string, unknown>) => {
        const res = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(body)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Ошибка запроса");
        return data;
    };

    const run = async (fn: () => Promise<void>) => {
        if (loading) return;
        setLoading(true);
        setError("");
        setMessage("");
        try {
            await fn();
        } catch (e) {
            setError(e instanceof Error ? e.message : "Неизвестная ошибка");
        } finally {
            setLoading(false);
        }
    };

    const submitLogin = (e: React.FormEvent) => {
        e.preventDefault();
        run(async () => {
            const data = await postJson("/api/web/login", { login: form.login, password: form.password });
            finishAuth(data.user);
        });
    };

    const submitRegister = (e: React.FormEvent) => {
        e.preventDefault();
        if (!agree) {
            setError("Необходимо принять условия Оферты и дать согласие на обработку персональных данных");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
            setError("Введите корректный email");
            return;
        }
        if (!emailToken) {
            setError("Подтвердите email кодом из письма");
            return;
        }
        run(async () => {
            const data = await postJson("/api/web/register", {
                username: form.username,
                email: form.email.trim(),
                emailToken,
                password: form.password,
                promo: form.promo || undefined
            });
            finishAuth(data.user);
        });
    };

    const sendRegisterCode = () => {
        run(async () => {
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) throw new Error("Введите корректный email");
            await postJson("/api/web/email/send-code", { email: form.email.trim() });
            setRegCodeSent(true);
            setRegEmailVerified(false);
            setEmailToken("");
            setMessage("Код отправлен на почту. Письмо может прийти в течение минуты.");
        });
    };

    const verifyRegisterCode = () => {
        run(async () => {
            const code = form.code.trim();
            if (!/^\d{6}$/.test(code)) throw new Error("Введите 6-значный код из письма");
            const data = await postJson("/api/web/email/verify-code", { email: form.email.trim(), code, purpose: "register" });
            if (data.emailToken) {
                setEmailToken(String(data.emailToken));
                setRegEmailVerified(true);
                setMessage("Email подтверждён. Завершите регистрацию.");
            } else if (data.login) {
                finishAuth(data.user);
            }
        });
    };

    const submitSync = (e: React.FormEvent) => {
        e.preventDefault();
        run(async () => {
            const data = await postJson("/api/web/sync", {
                syncCode: form.syncCode,
                username: form.username,
                password: form.password
            });
            finishAuth(data.user);
        });
    };

    const sendEmailCode = () => {
        run(async () => {
            if (!form.email.includes("@")) throw new Error("Введите корректный email");
            const data = await postJson("/api/web/email/send-code", { email: form.email });
            setCodeSent(true);
            setMessage("Код отправлен на почту. Письмо может прийти в течение минуты.");
            if (data.devCode) setDevCode(String(data.devCode));
        });
    };

    const submitEmailCode = (e: React.FormEvent) => {
        e.preventDefault();
        run(async () => {
            const data = await postJson("/api/web/email/verify-code", { email: form.email, code: form.code });
            if (data.login) {
                finishAuth(data.user);
            } else {
                if (data.emailToken) {
                    setEmailToken(String(data.emailToken));
                    setRegEmailVerified(true);
                    setRegCodeSent(false);
                }
                setMessage("Email подтверждён. Аккаунт с таким адресом ещё не создан — завершите регистрацию.");
                setMode("register");
            }
        });
    };

    return (
        <div className="auth-shell">
            <div className="auth-visual rv">
                <h1>Личный кабинет</h1>
                <p>
                    Управляйте подпиской, следите за устройствами, продлевайте доступ и получайте помощь —
                    в личном кабинете или в Telegram-боте.
                </p>
                <ul style={{ marginTop: 26 }}>
                    <li>
                        <b>Пробный период {trialDays} дня</b>
                        <span>Для новых аккаунтов, без банковской карты.</span>
                    </li>
                    <li>
                        <b>До 6 устройств</b>
                        <span>Телефон, ноутбук, планшет и ТВ в одной подписке.</span>
                    </li>
                    <li>
                        <b>Синхронизация с Telegram</b>
                        <span>Один аккаунт для сайта и бота.</span>
                    </li>
                </ul>
            </div>

            <div className="auth-card glass-card">
                {selected && (
                    <div className="order-summary">
                        <div>
                            <strong>{selected.tierName} · {RUB(selected.price)}</strong>
                            <p>До {selected.devices} устройств · {selected.periodLabel}</p>
                        </div>
                        <Link href={`/pricing?plan=${selected.id}${requested ? "&devices="+requested : ""}`}>Изменить</Link>
                    </div>
                )}
                <div className="auth-tabs" role="group" aria-label="Способ входа">
                    <button type="button" aria-pressed={mode === "login"} onClick={() => switchMode("login")}>
                        Вход
                    </button>
                    <button type="button" aria-pressed={mode === "register"} onClick={() => switchMode("register")}>
                        Регистрация
                    </button>
                    <button type="button" aria-pressed={mode === "sync"} onClick={() => switchMode("sync")}>
                        Telegram
                    </button>
                    <button type="button" aria-pressed={mode === "email"} onClick={() => switchMode("email")}>
                        Код из письма
                    </button>
                </div>

                {error ? <div className="err" role="alert">{error}</div> : null}
                {message ? <div className="ok-msg" role="status">{message}</div> : null}

                {mode === "login" && (
                    <form onSubmit={submitLogin}>
                        <h2>Вход в аккаунт</h2>
                        <p className="sub">Логин или email, который вы указывали при регистрации.</p>
                        <div className="field">
                            <label className="label" htmlFor="login-username">Логин или email</label>
                            <input className="input" id="login-username" autoComplete="username" value={form.login} onChange={setField("login")} required />
                        </div>
                        <div className="field">
                            <label className="label" htmlFor="login-password">Пароль</label>
                            <input className="input" id="login-password" type="password" autoComplete="current-password" value={form.password} onChange={setField("password")} required />
                        </div>
                        <button className="btn block" type="submit" disabled={loading}>
                            {loading ? "Входим…" : "Войти"}
                        </button>
                        <div className="auth-alt">
                            <span>Нет аккаунта? <button type="button" className="link-muted" style={{ background: "none", border: 0, padding: 0, boxShadow: "none", cursor: "pointer" }} onClick={() => switchMode("register")}>Зарегистрироваться</button></span>
                            <button type="button" className="link-muted" style={{ background: "none", border: 0, padding: 0, boxShadow: "none", cursor: "pointer" }} onClick={() => switchMode("email")}>
                                Войти по коду
                            </button>
                        </div>
                    </form>
                )}

                {mode === "register" && (
                    <form onSubmit={submitRegister}>
                        <h2>Создать аккаунт</h2>
                        <p className="sub">
                            Новым аккаунтам — {trialDays} дня бесплатно на {trialDevices} устройства. Карта не нужна.
                        </p>
                        <div className="field">
                            <label className="label" htmlFor="reg-username">Логин</label>
                            <input className="input" id="reg-username" autoComplete="username" value={form.username} onChange={setField("username")} minLength={3} maxLength={32} required placeholder="3–32 символа: латиница, цифры, _ . -" />
                        </div>
                        <div className="field">
                            <label className="label" htmlFor="reg-email">Email</label>
                            <div className="email-row">
                                <input className="input" id="reg-email" type="email" autoComplete="email" value={form.email} onChange={setEmailField} required placeholder="На него придёт код подтверждения" />
                                <button type="button" className="btn sm" onClick={sendRegisterCode} disabled={loading || regEmailVerified || !form.email.trim()}>
                                    {regCodeSent ? "Отправить ещё" : "Получить код"}
                                </button>
                            </div>
                        </div>
                        {regCodeSent && !regEmailVerified && (
                            <div className="field">
                                <label className="label" htmlFor="reg-email-code">Код из письма</label>
                                <div className="email-row">
                                    <input className="input mono" id="reg-email-code" inputMode="numeric" autoComplete="one-time-code" value={form.code} onChange={setField("code")} maxLength={6} required placeholder="000000" />
                                    <button type="button" className="btn sm" onClick={verifyRegisterCode} disabled={loading || form.code.trim().length < 6}>
                                        Подтвердить
                                    </button>
                                </div>
                            </div>
                        )}
                        {regEmailVerified ? <p className="email-verified">✓ Email подтверждён</p> : null}
                        <div className="field">
                            <label className="label" htmlFor="reg-password">Пароль</label>
                            <input className="input" id="reg-password" type="password" autoComplete="new-password" value={form.password} onChange={setField("password")} minLength={8} required placeholder="Минимум 8 символов" />
                        </div>
                        <div className="field">
                            <label className="label" htmlFor="reg-promo">Промокод или реферальный код (необязательно)</label>
                            <input className="input" id="reg-promo" value={form.promo} onChange={setField("promo")} placeholder="ARION-XXXXXX" />
                        </div>
                        <div className="consent">
                            <input
                                id="reg-consent"
                                type="checkbox"
                                checked={agree}
                                onChange={e => setAgree(e.target.checked)}
                                required
                            />
                            <label htmlFor="reg-consent">
                                Я принимаю условия{" "}
                                <Link href="/terms" target="_blank" rel="noopener noreferrer">Оферты</Link>, а также даю{" "}
                                <Link href="/consent" target="_blank" rel="noopener noreferrer">согласие</Link> на обработку
                                персональных данных на условиях{" "}
                                <Link href="/privacy" target="_blank" rel="noopener noreferrer">Политики обработки персональных данных</Link>
                            </label>
                        </div>
                        <button className="btn block" type="submit" disabled={loading || !agree}>
                            {loading ? "Создаём аккаунт…" : "Зарегистрироваться"}
                        </button>
                        <div className="auth-alt">
                            <span>Уже есть аккаунт? <button type="button" className="link-muted" style={{ background: "none", border: 0, padding: 0, boxShadow: "none", cursor: "pointer" }} onClick={() => switchMode("login")}>Войти</button></span>
                        </div>
                    </form>
                )}

                {mode === "sync" && (
                    <form onSubmit={submitSync}>
                        <h2>Синхронизация с ботом</h2>
                        <p className="sub">
                            Получите код в Telegram-боте («🔗 Синхронизация») и задайте логин с паролем для входа на сайт.
                        </p>
                        <div className="field">
                            <label className="label" htmlFor="sync-code">Код из бота</label>
                            <input className="input mono" id="sync-code" value={form.syncCode} onChange={setField("syncCode")} placeholder="ARION-XXXXXXXX" required />
                        </div>
                        <div className="field">
                            <label className="label" htmlFor="sync-username">Желаемый логин</label>
                            <input className="input" id="sync-username" autoComplete="username" value={form.username} onChange={setField("username")} minLength={3} maxLength={32} required />
                        </div>
                        <div className="field">
                            <label className="label" htmlFor="sync-password">Пароль</label>
                            <input className="input" id="sync-password" type="password" autoComplete="new-password" value={form.password} onChange={setField("password")} minLength={8} required placeholder="Минимум 8 символов" />
                        </div>
                        <button className="btn block" type="submit" disabled={loading}>
                            {loading ? "Привязываем…" : "Привязать аккаунт"}
                        </button>
                        <p className="form-note">
                            Нажимая на кнопку «Привязать аккаунт», я принимаю условия{" "}
                            <Link href="/terms">Оферты</Link> и даю согласие на обработку персональных данных на условиях{" "}
                            <Link href="/privacy">Политики обработки персональных данных</Link>.
                        </p>
                        <div className="auth-alt">
                            <span>Вернуться ко <button type="button" className="link-muted" style={{ background: "none", border: 0, padding: 0, boxShadow: "none", cursor: "pointer" }} onClick={() => switchMode("login")}>входу</button></span>
                            <Link href="/dashboard" className="link-muted">Личный кабинет</Link>
                        </div>
                    </form>
                )}

                {mode === "email" && (
                    <form onSubmit={submitEmailCode}>
                        <h2>Вход по коду из письма</h2>
                        <p className="sub">Отправим 6-значный код на email, привязанный к аккаунту.</p>
                        <div className="field">
                            <label className="label" htmlFor="email-login">Email</label>
                            <input className="input" id="email-login" type="email" autoComplete="email" value={form.email} onChange={setEmailField} required />
                        </div>
                        {!codeSent ? (
                            <button className="btn block" type="button" onClick={sendEmailCode} disabled={loading}>
                                {loading ? "Отправляем…" : "Отправить код"}
                            </button>
                        ) : (
                            <>
                                <div className="field">
                                    <label className="label" htmlFor="email-code">Код из письма</label>
                                    <input className="input mono" id="email-code" inputMode="numeric" autoComplete="one-time-code" value={form.code} onChange={setField("code")} maxLength={6} required placeholder="000000" />
                                    {devCode ? <p className="muted" style={{ fontSize: 12, marginTop: 8 }}>Тестовый режим: код <code>{devCode}</code></p> : null}
                                </div>
                                <button className="btn block" type="submit" disabled={loading}>
                                    {loading ? "Проверяем…" : "Войти"}
                                </button>
                                <div className="auth-alt">
                                    <button type="button" className="link-muted" style={{ background: "none", border: 0, padding: 0, boxShadow: "none", cursor: "pointer" }} onClick={sendEmailCode} disabled={loading}>
                                        Отправить код ещё раз
                                    </button>
                                </div>
                            </>
                        )}
                        <p className="form-note">
                            Нажимая на кнопку «Отправить код», я даю согласие на обработку персональных данных на условиях{" "}
                            <Link href="/privacy">Политики обработки персональных данных</Link>.
                        </p>
                        <div className="auth-alt">
                            <button type="button" className="link-muted" style={{ background: "none", border: 0, padding: 0, boxShadow: "none", cursor: "pointer" }} onClick={() => switchMode("login")}>
                                ← Вернуться ко входу по паролю
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
