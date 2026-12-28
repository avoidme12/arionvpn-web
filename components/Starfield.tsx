"use client";

import { useEffect, useRef } from "react";

import { usePathname } from "next/navigation";

type Star = { x: number; y: number; z: number; h: string };

export default function Starfield() {
    const home = usePathname() === "/";
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let W = 0;
        let H = 0;
        let stars: Star[] = [];
        let mx = 0;
        let my = 0;
        let shot: { t: number; x: number; y: number } | null = null;
        let next = 4000;
        let raf = 0;

        function size() {
            const lite = Boolean(window.__lite);
            const d = Math.min(window.devicePixelRatio || 1, lite ? 1 : 2);
            W = window.innerWidth;
            H = window.innerHeight;
            canvas!.width = W * d;
            canvas!.height = H * d;
            ctx!.setTransform(d, 0, 0, d, 0, 0);
            const count = Math.min(lite ? 160 : 420, (W * H) / 3500);
            stars = Array.from({ length: count }, () => ({
                x: Math.random() * W,
                y: Math.random() * H,
                z: Math.random() ** 2,
                h: Math.random() < 0.12 ? "255,255,255" : "205,205,205"
            }));
        }

        function edges(t: number) {
            const k = W < 900 ? 0.45 : 1;
            const m = Math.min(W, H);
            const d = Math.sin(window.scrollY / 900) * 40;
            const T = calm ? 0 : t;
            ctx!.save();
            ctx!.globalAlpha = k;
            ctx!.lineWidth = 1;

            const ball = (X: number, Y: number, R: number) => {
                let g = ctx!.createRadialGradient(X, Y, R * 0.8, X, Y, R * 1.7);
                g.addColorStop(0, "rgba(255,255,255,.14)");
                g.addColorStop(1, "rgba(255,255,255,0)");
                ctx!.fillStyle = g;
                ctx!.beginPath();
                ctx!.arc(X, Y, R * 1.7, 0, 7);
                ctx!.fill();
                g = ctx!.createRadialGradient(X - R * 0.4, Y - R * 0.5, R * 0.05, X, Y, R * 1.1);
                g.addColorStop(0, "#a8a8a8");
                g.addColorStop(0.4, "#3a3a3a");
                g.addColorStop(1, "#080808");
                ctx!.fillStyle = g;
                ctx!.beginPath();
                ctx!.arc(X, Y, R, 0, 7);
                ctx!.fill();
            };

            const ring = (X: number, Y: number, a: number, b: number, tilt: number, al: number, speed: number, part?: string) => {
                const A = part === "b" ? [Math.PI, 2 * Math.PI] : part === "f" ? [0, Math.PI] : [0, 7];
                ctx!.strokeStyle = `rgba(255,255,255,${al})`;
                ctx!.beginPath();
                ctx!.ellipse(X, Y, a, b, tilt, A[0], A[1]);
                ctx!.stroke();
                const o = T * speed;
                if (part && (part === "b") !== (Math.sin(o) < 0)) return;
                const u = Math.cos(o) * a;
                const v = Math.sin(o) * b;
                ctx!.fillStyle = "#fff";
                ctx!.beginPath();
                ctx!.arc(X + u * Math.cos(tilt) - v * Math.sin(tilt), Y + u * Math.sin(tilt) + v * Math.cos(tilt), 2.4, 0, 7);
                ctx!.fill();
            };

            ring(W / 2, H / 2, W * 0.51, H * 0.62, -0.16, 0.13, 0.00007);
            ring(W / 2, H / 2, W * 0.57, H * 0.8, 0.12, 0.08, -0.00005);

            const ly = H * 0.74 - d;
            const lr = (q?: string) => {
                ring(0, ly, m * 0.36, m * 0.11, -0.35, 0.24, 0.0003, q);
                ring(0, ly, m * 0.48, m * 0.17, -0.35, 0.12, -0.0002, q);
            };
            lr("b");
            ball(0, ly, m * 0.23);
            lr("f");

            const ry = H * 0.26 + d;
            const rr = (q?: string) => {
                for (const s of [1.6, 1.85, 2.15]) ring(W * 0.97, ry, m * 0.11 * s, m * 0.035 * s, 0.38, 0.3 / s, 0.0004 / s, q);
            };
            rr("b");
            ball(W * 0.97, ry, m * 0.11);
            rr("f");
            ball(W * 0.91, H * 0.88 - d * 0.5, m * 0.035);
            ball(W * 0.07, H * 0.17 + d * 0.5, m * 0.022);

            const constellations: number[][][] = [
                [[0.02, 0.3], [0.07, 0.36], [0.05, 0.45], [0.11, 0.5], [0.08, 0.57]],
                [[0.88, 0.52], [0.95, 0.57], [0.92, 0.66], [0.98, 0.72], [0.9, 0.76]],
                [[0.86, 0.06], [0.93, 0.1], [0.98, 0.05]]
            ];
            for (const P of constellations) {
                ctx!.strokeStyle = "rgba(255,255,255,.22)";
                ctx!.beginPath();
                P.forEach(([a, b], i) => {
                    const px = a * W;
                    const py = b * H + d * 0.3;
                    if (i) ctx!.lineTo(px, py);
                    else ctx!.moveTo(px, py);
                });
                ctx!.stroke();
                ctx!.fillStyle = "#fff";
                for (const [a, b] of P) {
                    ctx!.beginPath();
                    ctx!.arc(a * W, b * H + d * 0.3, 2, 0, 7);
                    ctx!.fill();
                }
            }
            ctx!.restore();
        }

        function draw(t: number) {
            ctx!.clearRect(0, 0, W, H);
            edges(t);
            for (const p of stars) {
                const X = p.x + mx * p.z * 30;
                const Y = ((p.y - window.scrollY * p.z * 0.18 + my * p.z * 30) % H + H) % H;
                const a = 0.25 + p.z * 0.65 + (calm ? 0 : Math.sin(t / 1100 + p.x) * 0.12);
                const r = 0.45 + p.z * 1.3;
                ctx!.fillStyle = `rgba(${p.h},${a})`;
                ctx!.beginPath();
                ctx!.arc(X, Y, r, 0, 7);
                ctx!.fill();
                if (p.z > 0.82) {
                    ctx!.fillStyle = `rgba(${p.h},.09)`;
                    ctx!.beginPath();
                    ctx!.arc(X, Y, r * 5, 0, 7);
                    ctx!.fill();
                }
            }
            if (calm) return;
            if (t > next) {
                shot = { t, x: Math.random() * W * 0.7, y: Math.random() * H * 0.4 };
                next = t + 7000 + Math.random() * 6000;
            }
            if (shot) {
                const k = (t - shot.t) / 900;
                if (k > 1) shot = null;
                else {
                    const X = shot.x + k * 320;
                    const Y = shot.y + k * 140;
                    const g = ctx!.createLinearGradient(X - 110, Y - 48, X, Y);
                    g.addColorStop(0, "transparent");
                    g.addColorStop(1, `rgba(237,237,237,${1 - k})`);
                    ctx!.strokeStyle = g;
                    ctx!.lineWidth = 1.5;
                    ctx!.beginPath();
                    ctx!.moveTo(X - 110, Y - 48);
                    ctx!.lineTo(X, Y);
                    ctx!.stroke();
                }
            }
            raf = requestAnimationFrame(draw);
        }

        const onResize = () => {
            size();
            if (calm) draw(0);
        };
        const onScroll = () => {
            if (calm) draw(0);
        };
        const onPointerMove = (e: PointerEvent) => {
            if (!calm) {
                mx = e.clientX / W - 0.5;
                my = e.clientY / H - 0.5;
            }
            const el = (e.target as Element | null)?.closest?.(".plan,.card,#tech li,nav,.periods,.glass-card");
            if (el) {
                const r = el.getBoundingClientRect();
                (el as HTMLElement).style.setProperty("--lx", `${e.clientX - r.left}px`);
                (el as HTMLElement).style.setProperty("--ly", `${e.clientY - r.top}px`);
            }
        };

        window.addEventListener("resize", onResize);
        if (calm) window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("pointermove", onPointerMove);
        size();
        draw(0);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", onResize);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("pointermove", onPointerMove);
        };
    }, [home]);

    return home ? null : <canvas ref={canvasRef} id="stars" aria-hidden="true" />;
}
