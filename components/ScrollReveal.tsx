"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export default function ScrollReveal() {
    const pathname = usePathname();

    useEffect(() => {
        const root = document.documentElement;
        root.classList.add("has-reveal");
        const els = Array.from(document.querySelectorAll<HTMLElement>(".sr"));
        if (!("IntersectionObserver" in window)) {
            els.forEach(e => e.classList.add("in"));
            return;
        }
        const io = new IntersectionObserver(entries => {
            entries.forEach(x => {
                if (x.isIntersecting) {
                    x.target.classList.add("in");
                    io.unobserve(x.target);
                }
            });
        }, { threshold: 0.15 });
        els.forEach(e => io.observe(e));
        return () => io.disconnect();
    }, [pathname]);

    return null;
}
