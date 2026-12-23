"use client";

import { useEffect, useRef, useState } from "react";

const CARDS = [
    { label: "Провайдер", off: "Видит весь ваш трафик", on: "Видит соединение с сервером, но не содержимое" },
    { label: "Сайт", off: "Видит ваш настоящий IP", on: "Видит адрес сервера вместо вашего" },
    { label: "Владелец Wi-Fi", off: "Видит ваш IP-адрес", on: "Не видит ваш IP-адрес" }
];

export default function Compare() {
    const [mode, setMode] = useState<0 | 1>(0);
    const sectionRef = useRef<HTMLElement | null>(null);
    const userClicked = useRef(false);

    useEffect(() => {
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (calm) return;
        const el = sectionRef.current;
        if (!el || !("IntersectionObserver" in window)) return;
        const io = new IntersectionObserver(entries => {
            if (entries[0].isIntersecting) {
                io.disconnect();
                setTimeout(() => {
                    if (!userClicked.current) setMode(1);
                }, 1400);
            }
        }, { threshold: 0.6 });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    const pick = (v: 0 | 1) => {
        userClicked.current = true;
        setMode(v);
    };

    return (
        <section className={`cmp sr${mode === 1 ? " safe" : ""}`} id="cmp-sec" ref={sectionRef}>
            <h2 className="sr">Что видят о вас</h2>
            <div className="sw sr" role="group" aria-label="Режим">
                <button type="button" data-v={0} aria-pressed={mode === 0} onClick={() => pick(0)}>
                    Без VPN
                </button>
                <button type="button" data-v={1} aria-pressed={mode === 1} onClick={() => pick(1)}>
                    С ArionVPN
                </button>
            </div>
            <div className="cmpgrid sr">
                {CARDS.map(c => (
                    <div className="cc glass" key={c.label}>
                        <span>{c.label}</span>
                        <b>{mode === 0 ? c.off : c.on}</b>
                    </div>
                ))}
            </div>
        </section>
    );
}
