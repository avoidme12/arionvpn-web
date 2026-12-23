"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";

const APPS = [
    { label: "🤖 Android (APK)", href: "https://github.com/Happ-proxy/happ-android/releases/latest/download/Happ.apk" },
    { label: "🤖 Google Play", href: "https://play.google.com/store/apps/details?id=com.happproxy" },
    { label: "🍏 iPhone / iPad", href: "https://apps.apple.com/us/app/happ-proxy-utility/id6504287215" },
    { label: "💻 Windows", href: "https://github.com/Happ-proxy/happ-desktop/releases/latest" },
    { label: "📺 Android TV", href: "https://play.google.com/store/apps/details?id=com.happproxy" }
];

export default function ConnectClient({ subUrl = "" }: { subUrl?: string }) {
    const [qr, setQr] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!subUrl || !/^https?:\/\//i.test(subUrl)) {
            setQr(null);
            return;
        }
        let alive = true;
        QRCode.toDataURL(subUrl, { width: 360, margin: 1, color: { dark: "#000000", light: "#ffffff" } })
            .then(url => {
                if (alive) setQr(url);
            })
            .catch(() => {});
        return () => {
            alive = false;
        };
    }, [subUrl]);

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(subUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        } catch (e) {
            // ignore
        }
    };

    const valid = /^https?:\/\//i.test(subUrl);

    return (
        <div className="connect-grid" style={{ paddingBottom: 80 }}>
            <section className="card glass-card">
                <h3>Шаг 1. Установите Happ</h3>
                <p className="muted" style={{ fontSize: 14, marginBottom: 14 }}>
                    Happ — бесплатный клиент, который поддерживает подписки ArionVPN на всех устройствах.
                </p>
                <div className="row-actions" style={{ marginTop: 0 }}>
                    {APPS.map(a => (
                        <a key={a.href} className="btn sm alt" href={a.href} target="_blank" rel="noopener noreferrer">
                            {a.label}
                        </a>
                    ))}
                </div>
                <div className="divider" />
                <div className="step">
                    <b>Шаг 2. Добавьте подписку</b>
                    <span>В Happ нажмите «+» → «Добавить подписку» и вставьте ссылку ниже. Или нажмите «Открыть в Happ».</span>
                </div>
                <div className="step">
                    <b>Шаг 3. Подключитесь</b>
                    <span>Выберите сервер и нажмите кнопку подключения. Готово — ваш IP скрыт.</span>
                </div>
                <div className="step">
                    <b>Если что-то не работает</b>
                    <span>Сбросьте устройства в личном кабинете и добавьте подписку заново. Не помогло — напишите в поддержку.</span>
                </div>
            </section>

            <section className="card glass-card">
                <h3>Ваша подписка</h3>
                {valid ? (
                    <>
                        <label className="label" htmlFor="connect-sub" style={{ marginTop: 14 }}>Ссылка подписки</label>
                        <div className="sub-link">
                            <code id="connect-sub">{subUrl}</code>
                            <button type="button" className="btn sm alt" onClick={copy}>
                                {copied ? "Скопировано ✓" : "Копировать"}
                            </button>
                        </div>
                        <div className="row-actions">
                            <a className="btn sm" href={`happ://add/${subUrl}`}>Открыть в Happ</a>
                        </div>
                        {qr ? (
                            <div className="qr-box" style={{ marginTop: 18 }}>
                                <img src={qr} alt="QR-код ссылки подписки ArionVPN" width={180} height={180} />
                            </div>
                        ) : null}
                        <p className="muted" style={{ fontSize: 13, marginTop: 14 }}>
                            Никому не передавайте ссылку подписки: она даёт доступ к вашему VPN. При утечке сбросьте устройства и создайте новую ссылку в кабинете.
                        </p>
                    </>
                ) : (
                    <>
                        <p className="muted" style={{ fontSize: 15, marginTop: 12 }}>
                            Ссылка подписки не передана. Откройте личный кабинет или Telegram-бота — там будет ваша персональная ссылка и QR-код.
                        </p>
                        <div className="row-actions">
                            <Link className="btn sm" href="/dashboard">Личный кабинет</Link>
                            <Link className="btn sm alt" href="/login">Войти</Link>
                        </div>
                    </>
                )}
            </section>
        </div>
    );
}
