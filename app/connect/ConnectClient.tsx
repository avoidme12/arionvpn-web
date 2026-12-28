"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import QRCode from "qrcode";

const apps = [
    { id:"android", label:"Android · Google Play", href:"https://play.google.com/store/apps/details?id=com.happproxy" },
    { id:"ios", label:"iPhone и iPad", href:"https://apps.apple.com/us/app/happ-proxy-utility/id6504287215" },
    { id:"windows", label:"Windows", href:"https://github.com/Happ-proxy/happ-desktop/releases/latest" },
    { id:"tv", label:"Android TV", href:"https://play.google.com/store/apps/details?id=com.happproxy" },
    { id:"apk", label:"Android · файл APK", href:"https://github.com/Happ-proxy/happ-android/releases/latest/download/Happ.apk" }
];

function platform() {
    const ua = navigator.userAgent;
    if (/Android TV|GoogleTV|BRAVIA/i.test(ua)) return "tv";
    if (/Android/i.test(ua)) return "android";
    if (/iPad|iPhone|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "ios";
    if (/Windows/i.test(ua)) return "windows";
    return "";
}

export default function ConnectClient({ subUrl = "" }: { subUrl?: string }) {
    const [device,setDevice] = useState("");
    const [qr, setQr] = useState("");
    const [retry,setRetry] = useState(0);
    const [message,setMessage] = useState("");
    const field = useRef<HTMLInputElement>(null);
    const primary = apps.find(app => app.id === device);
    const valid = /^https?:\/\//i.test(subUrl);
    useEffect(() => { setDevice(platform()); }, []);
    useEffect(() => {
        let alive = true;
        setQr("");
        setMessage("");
        if (valid) QRCode.toDataURL(subUrl, {width:360, margin:4})
            .then(url=>{ if(alive) setQr(url); })
            .catch(()=>{ if(alive) setQr("error"); });
        return () => { alive=false; };
    },[subUrl,valid,retry]);

    async function copy() {
        try {
            await navigator.clipboard.writeText(subUrl);
            setMessage("Ссылка скопирована.");
        } catch {
            field.current?.focus();
            field.current?.select();
            setMessage("Автоматическое копирование недоступно. Скопируйте выделенную ссылку вручную.");
        }
    }

    return (
        <div className="setup">
            <section>
                <h2>1. Установите Happ</h2>
                <p>Happ — бесплатное приложение, через которое вы подключаетесь к ArionVPN.</p>
                {primary && <a className="btn" href={primary.href} target="_blank" rel="noopener noreferrer">Скачать для {primary.label}</a>}
                <details open={!primary}>
                    <summary>{primary ? "Другие варианты установки" : "Выберите устройство"}</summary>
                    {apps.filter(app=>app!==primary).map(app=>
                        <a key={app.id} href={app.href} target="_blank" rel="noopener noreferrer">{app.label}</a>
                    )}
                </details>
                <details>
                    <summary>Другие приложения</summary>
                    <p>Кроме Happ подойдут <b>v2rayTun</b>, <b>INCY</b> и <b>FlClashX</b> — в них тоже работает привязка устройств. Clash-совместимые клиенты (Clash Verge, FlClash, Mihomo) получат YAML-конфиг.</p>
                    <p>В v2rayNG, v2rayN, sing-box и Streisand привязка устройств не поддерживается: вместо конфигурации приложение покажет «Клиент не поддерживает привязку устройств». Установите Happ или <Link href="/dashboard">напишите в поддержку</Link> — для вашего аккаунта привязку отключат.</p>
                </details>
            </section>
            <section>
                <h2>{valid ? "2. Добавьте подписку" : "2. Получите ссылку подписки"}</h2>
                {valid ? <>
                    <p>Откройте ссылку в Happ или отсканируйте QR-код на другом устройстве. Для ручной настройки нажмите «+» в Happ и вставьте ссылку.</p>
                    <a className="btn" href={`happ://add/${subUrl}`}>Открыть в Happ</a>
                    <div className="sub-link">
                        <input className="input" ref={field} readOnly aria-label="Ссылка подписки" value={subUrl} onFocus={e=>e.target.select()} />
                        <button className="btn sm alt" type="button" onClick={copy}>Копировать</button>
                    </div>
                    <p role="status">{message}</p>
                    {qr==="error" ? <div role="alert">
                        <p>Не удалось создать QR-код. Добавьте ссылку вручную или повторите попытку.</p>
                        <button className="btn sm alt" type="button" onClick={()=>setRetry(r=>r+1)}>Повторить</button>
                    </div> : qr && <img src={qr} alt="QR-код подписки" width={164} height={164} />}
                    <small>Никому не передавайте ссылку и QR-код. Они дают доступ к вашей подписке.</small>
                </> : <>
                    <p>Войдите в личный кабинет или откройте Telegram-бота. В разделе «Подписка» скопируйте персональную ссылку. В Happ нажмите «+», выберите «Добавить подписку» и вставьте ссылку.</p>
                    <Link className="btn" href="/dashboard">Открыть кабинет</Link>
                    <Link className="setup-link" href="/login">Войти</Link>
                </>}
            </section>
            <section>
                <h2>3. Подключитесь</h2>
                <p>В Happ выберите сервер и нажмите кнопку подключения.</p>
                <details>
                    <summary>Не получается подключиться?</summary>
                    <p>Проверьте срок подписки и убедитесь, что ссылка скопирована полностью. Попробуйте другой сервер. Если это не помогло, <Link href="/dashboard">напишите в поддержку</Link>.</p>
                    <p>Сбрасывайте устройства только при необходимости. После сброса придётся заново подключить каждое из них.</p>
                </details>
            </section>
        </div>
    );
}
