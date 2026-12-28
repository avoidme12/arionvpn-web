"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import ArionLogo from "@/components/ArionLogo";

const LINKS = [
    { href: "/#how", label: "Как работает" },
    { href: "/#tech", label: "Технологии" },
    { href: "/#price", label: "Тарифы" },
    { href: "/#faq", label: "Вопросы" }
];

export default function SiteNav() {
    const trigger = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useState(false);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape" && open) {
                setOpen(false);
                trigger.current?.focus();
            }
        };
        const onClick = (e: MouseEvent) => {
            const nav = document.querySelector("header.site-head nav");
            if (nav && !nav.contains(e.target as Node)) setOpen(false);
        };
        window.addEventListener("keydown", onKey);
        document.addEventListener("click", onClick);
        return () => {
            window.removeEventListener("keydown", onKey);
            document.removeEventListener("click", onClick);
        };
    }, [open]);

    return (
        <header className="site-head">
            <div className="wrap">
                <nav onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }} className={open ? "open" : ""} aria-label="Основная навигация">
                    <Link href="/" className="logo logo-mark" aria-label="ArionVPN — на главную" onClick={() => setOpen(false)}>
                        <ArionLogo decorative />
                        <span>ArionVPN</span>
                    </Link>
                    <button
                        ref={trigger}
                        type="button"
                        className="bg"
                        aria-label="Меню"
                        aria-expanded={open}
                        aria-controls="menu"
                        onClick={() => setOpen(v => !v)}
                    >
                        <i />
                        <i />
                    </button>
                    <div className="nav-links" id="menu">
                        {LINKS.map(l => (
                            <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
                                {l.label}
                            </Link>
                        ))}
                        <Link href="/login" onClick={() => setOpen(false)}>
                            Войти
                        </Link>
                    </div>
                </nav>
            </div>
        </header>
    );
}
