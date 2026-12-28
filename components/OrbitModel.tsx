"use client";

import { useEffect, useRef } from "react";
import type { Model } from "./models";

export default function OrbitModel({kind}: {kind: Model}) {
    const ref = useRef<HTMLCanvasElement>(null);
    useEffect(() => {
        const canvas = ref.current!;
        let cancelled = false;
        let dispose: (() => void) | undefined;
        const observer = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting) return;
            observer.disconnect();
            if (matchMedia("(prefers-reduced-motion: reduce)").matches || window.__lite) return;
            import("./models").then(({mountModel}) => {
                if (!cancelled) dispose = mountModel(canvas, kind);
            }).catch(() => { /* Keep the pre-rendered still. */ });
        }, {rootMargin:"240px"});
        observer.observe(canvas);
        return () => {
            cancelled = true;
            observer.disconnect();
            dispose?.();
        };
    }, [kind]);
    return <div aria-hidden="true" className={`model model-${kind}`}>
        <canvas ref={ref} />
    </div>;
}
