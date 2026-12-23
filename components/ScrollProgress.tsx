"use client";

import { useEffect, useRef } from "react";

export default function ScrollProgress() {
    const ref = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const upd = () => {
            const max = document.documentElement.scrollHeight - window.innerHeight;
            el.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
        };
        window.addEventListener("scroll", upd, { passive: true });
        window.addEventListener("resize", upd);
        upd();
        return () => {
            window.removeEventListener("scroll", upd);
            window.removeEventListener("resize", upd);
        };
    }, []);

    return <div id="bar" ref={ref} aria-hidden="true" />;
}
