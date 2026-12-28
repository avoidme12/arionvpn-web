"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const STORAGE_KEY = "arion_cookie_notice";

export default function CookieNotice() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        try {
            if (!localStorage.getItem(STORAGE_KEY)) setVisible(true);
        } catch {
            setVisible(true);
        }
    }, []);

    if (!visible) return null;

    const dismiss = () => {
        try {
            localStorage.setItem(STORAGE_KEY, "1");
        } catch {
            // ignore
        }
        setVisible(false);
    };

    return (
        <div className="cookie-note" role="region" aria-label="Уведомление об использовании файлов cookie">
            <p>
                Мы используем cookie.{" "}
                <Link href="/cookies">Как это работает</Link>.
            </p>
            <button type="button" className="btn sm" onClick={dismiss}>
                Понятно
            </button>
        </div>
    );
}
