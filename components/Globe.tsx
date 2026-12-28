"use client";

import { useEffect, useRef } from "react";

export default function Globe() {
    const space = useRef<HTMLCanvasElement>(null);
    const slot = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let cancelled = false;
        let cleanup: (() => void) | undefined;
        import("./space").then(({ mountSpace }) => {
            if (!cancelled && space.current && slot.current && space.current.getContext("webgl2")) {
                cleanup = mountSpace(space.current, slot.current);
            }
        }).catch(() => { /* Keep the pre-rendered planet if WebGL is unavailable. */ });
        return () => { cancelled = true; cleanup?.(); };
    }, []);

    return (
        <>
            <div className="cosmos" aria-hidden="true"><canvas ref={space} /></div>
            <div className="stage" aria-hidden="true" ref={slot} />
        </>
    );
}
