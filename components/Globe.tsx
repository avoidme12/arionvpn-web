"use client";

import { useEffect, useRef, useState } from "react";
import { LAND } from "@/lib/land";

type V3 = [number, number, number];

const CITIES: { c: V3; name: string; dx: number; dy: number }[] = [
    { c: [0, 0, 0], name: "Москва", dx: 30, dy: -9 },
    { c: [0, 0, 0], name: "Франкфурт", dx: 8, dy: 20 },
    { c: [0, 0, 0], name: "Нью-Йорк", dx: 0, dy: 20 }
];

const PROTOCOLS: [string, string, string][] = [
    ["VLESS + Reality", "Маскировка под обычный TLS 1.3", "TCP 443"],
    ["gRPC", "Потоки HTTP/2 в одном соединении", "TCP 443, HTTP/2"],
    ["XHTTP", "Обычные HTTP-запросы и ответы", "TCP 443, HTTP"],
    ["Hysteria2", "QUIC, устойчив к потерям", "UDP 443, QUIC"]
];

function vec(lo: number, la: number): V3 {
    const a = (lo * Math.PI) / 180;
    const b = (la * Math.PI) / 180;
    return [Math.cos(b) * Math.sin(a), -Math.sin(b), Math.cos(b) * Math.cos(a)];
}

export default function Globe() {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const statusRef = useRef<HTMLDivElement | null>(null);
    const stateRef = useRef({ on: false });
    const [on, setOn] = useState(false);
    const [protoIndex, setProtoIndex] = useState(0);
    const [live, setLive] = useState({ ping: 0, down: 0 });

    useEffect(() => {
        const G = canvasRef.current;
        if (!G) return;
        const g = G.getContext("2d");
        if (!g) return;

        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const dpr = Math.min(window.devicePixelRatio || 1, window.__lite ? 1 : 2);
        let W = 0;
        let R = 0;
        let rot = 0;
        let tilt = -0.35;
        let drag: [number, number] | null = null;
        let link = 0;
        let raf = 0;

        const C: V3[] = [vec(37.6, 55.7), vec(8.7, 50.1), vec(-74, 40.7)];
        const pts: V3[] = [];
        for (const [la, n, ...r] of LAND) {
            for (let k = 0; k < r.length; k += 2) {
                for (let i = r[k]; i < r[k] + r[k + 1]; i++) {
                    if (!(window.__lite && i % 2)) pts.push(vec(-180 + (i * 360) / n, la));
                }
            }
        }

        function size() {
            W = window.innerWidth;
            const w = G!.clientWidth;
            G!.width = G!.height = w * dpr;
            g!.setTransform(dpr, 0, 0, dpr, 0, 0);
            R = w * 0.38;
        }

        function proj([x, y, z]: V3): V3 {
            const c = Math.cos(rot);
            const n = Math.sin(rot);
            const x1 = x * c - z * n;
            const z1 = x * n + z * c;
            const ct = Math.cos(tilt);
            const st = Math.sin(tilt);
            const y1 = y * ct - z1 * st;
            const z2 = y * st + z1 * ct;
            const k = 3 / (3 - z2);
            const m = G!.clientWidth / 2;
            return [m + x1 * R * k, m + y1 * R * k, z2];
        }

        const LV: V3 = (() => {
            const v = [-0.55, -0.5, 0.67];
            const l = Math.hypot(...v);
            return [(v[0] / l), (v[1] / l), (v[2] / l)] as V3;
        })();

        function r3([x, y, z]: V3): V3 {
            const c = Math.cos(rot);
            const n = Math.sin(rot);
            const x1 = x * c - z * n;
            const z1 = x * n + z * c;
            const ct = Math.cos(tilt);
            const st = Math.sin(tilt);
            return [x1, y * ct - z1 * st, y * st + z1 * ct];
        }

        function dot(c: CanvasRenderingContext2D, x: number, y: number, r: number, a: number) {
            c.fillStyle = `rgba(255,255,255,${a})`;
            c.beginPath();
            c.arc(x, y, r, 0, 7);
            c.fill();
        }

        function arc(i: number, u: number): V3 {
            const a = C[i];
            const b = C[i + 1];
            const v: V3 = [
                a[0] * (1 - u) + b[0] * u,
                a[1] * (1 - u) + b[1] * u,
                a[2] * (1 - u) + b[2] * u
            ];
            const l = Math.hypot(...v);
            const h = 1 + Math.sin(u * Math.PI) * (i ? 0.3 : 0.16);
            return proj([(v[0] / l) * h, (v[1] / l) * h, (v[2] / l) * h]);
        }

        function route(t: number) {
            g!.strokeStyle = `rgba(255,255,255,${0.8 * link})`;
            g!.lineWidth = 1.6;
            for (let i = 0; i < 2; i++) {
                g!.beginPath();
                for (let n = 0; n <= 40; n++) {
                    const [x, y] = arc(i, n / 40);
                    if (n) g!.lineTo(x, y);
                    else g!.moveTo(x, y);
                }
                g!.stroke();
            }
            for (let n = 0; n < 6; n++) {
                const back = n > 2;
                const q = ((calm ? 0 : t / 650) + n * 0.67) % 2;
                const p = back ? 2 - q : q;
                const i = Math.min(1, p | 0);
                for (let k = 0; k < 5; k++) {
                    const u = Math.max(0, Math.min(1, p - i + (back ? k : -k) * 0.03));
                    const [x, y] = arc(i, u);
                    if (back) {
                        g!.strokeStyle = `rgba(255,255,255,${link * (1 - k / 5)})`;
                        g!.beginPath();
                        g!.arc(x, y, 3.6 - k * 0.5, 0, 7);
                        g!.stroke();
                    } else {
                        dot(g!, x, y, 4.2 - k * 0.6, link * (1 - k / 5));
                    }
                }
            }
            g!.font = "12px monospace";
            g!.textAlign = "center";
            C.forEach((c, i) => {
                const [x, y] = proj(c);
                dot(g!, x, y, 4.5, link);
                g!.fillStyle = `rgba(255,255,255,${link})`;
                g!.fillText(CITIES[i].name, x + CITIES[i].dx, y + CITIES[i].dy);
            });
            g!.lineWidth = 1;
        }

        function frame(t: number) {
            const w = G!.clientWidth;
            g!.clearRect(0, 0, w, w);
            const isOn = stateRef.current.on;
            if (!drag) {
                if (isOn) {
                    const d = Math.atan2(Math.sin(-0.26 - rot), Math.cos(-0.26 - rot));
                    rot += calm ? d : d * 0.06;
                    tilt += (-0.6 - tilt) * (calm ? 1 : 0.06);
                } else if (!calm) {
                    rot += 0.004;
                }
            }
            const m = w / 2;

            const orb = (front: boolean) => {
                const o = t / 1600;
                g!.strokeStyle = "rgba(255,255,255,.22)";
                g!.beginPath();
                g!.ellipse(w / 2, w / 2, R * 1.28, R * 0.34, -0.4, front ? 0 : Math.PI, front ? Math.PI : 2 * Math.PI);
                g!.stroke();
                if ((Math.sin(o) >= 0) !== front) return;
                const ex = Math.cos(o) * R * 1.28;
                const ey = Math.sin(o) * R * 0.34;
                dot(g!, w / 2 + ex * Math.cos(-0.4) - ey * Math.sin(-0.4), w / 2 + ex * Math.sin(-0.4) + ey * Math.cos(-0.4), 3.5, 1);
            };
            orb(false);

            let a = g!.createRadialGradient(m, m, R * 0.96, m, m, R * 1.3);
            a.addColorStop(0, "rgba(255,255,255,.3)");
            a.addColorStop(0.22, "rgba(210,210,210,.09)");
            a.addColorStop(1, "rgba(210,210,210,0)");
            g!.fillStyle = a;
            g!.beginPath();
            g!.arc(m, m, R * 1.3, 0, 7);
            g!.fill();

            a = g!.createRadialGradient(m - R * 0.45, m - R * 0.5, R * 0.05, m, m, R * 1.05);
            a.addColorStop(0, "#3b3b3b");
            a.addColorStop(0.5, "#151515");
            a.addColorStop(1, "#030303");
            g!.fillStyle = a;
            g!.beginPath();
            g!.arc(m, m, R, 0, 7);
            g!.fill();

            // Сетка меридианов и параллелей
            g!.strokeStyle = "rgba(255,255,255,.07)";
            g!.lineWidth = 0.8;
            for (let la = -60; la <= 60; la += 30) {
                g!.beginPath();
                let pen = 0;
                for (let lo = -180; lo <= 180; lo += 4) {
                    const [x, y, z] = proj(vec(lo, la));
                    if (z > 0) {
                        if (pen) g!.lineTo(x, y);
                        else g!.moveTo(x, y);
                        pen = 1;
                    } else pen = 0;
                }
                g!.stroke();
            }
            for (let lo = -180; lo < 180; lo += 30) {
                g!.beginPath();
                let pen = 0;
                for (let la = -88; la <= 88; la += 4) {
                    const [x, y, z] = proj(vec(lo, la));
                    if (z > 0) {
                        if (pen) g!.lineTo(x, y);
                        else g!.moveTo(x, y);
                        pen = 1;
                    } else pen = 0;
                }
                g!.stroke();
            }
            g!.lineWidth = 1;

            // Континенты: освещённые точки, ночью — огни городов
            pts.forEach((p, i) => {
                const q = r3(p);
                if (q[2] <= 0) return;
                const k = 3 / (3 - q[2]);
                const x = m + q[0] * R * k;
                const y = m + q[1] * R * k;
                const b = Math.max(0, q[0] * LV[0] + q[1] * LV[1] + q[2] * LV[2]);
                const f = 0.55 + 0.45 * Math.min(1, q[2] * 3);
                dot(g!, x, y, 0.55 + q[2] * 1.05, (0.16 + 0.84 * Math.pow(b, 0.75)) * f);
                if (b < 0.22 && i % 19 === 0) {
                    dot(g!, x, y, 1.1, (0.5 + 0.4 * Math.sin(t / 600 + i)) * f * (1 - b * 3));
                }
            });

            C.forEach(c => {
                const q = r3(c);
                if (q[2] <= 0.05) return;
                const k = 3 / (3 - q[2]);
                const x = m + q[0] * R * k;
                const y = m + q[1] * R * k;
                for (let n = 0; n < 2; n++) {
                    const u = (t / 2600 + n * 0.5) % 1;
                    const e = 3 + u * 20;
                    g!.strokeStyle = `rgba(255,255,255,${(1 - u) * 0.55 * q[2]})`;
                    g!.beginPath();
                    g!.ellipse(x, y, e, e * Math.max(0.3, q[2]), 0, 0, 7);
                    g!.stroke();
                }
                dot(g!, x, y, 3, 0.95 * Math.min(1, q[2] * 3));
            });

            a = g!.createRadialGradient(m, m, R * 0.76, m, m, R);
            a.addColorStop(0, "rgba(255,255,255,0)");
            a.addColorStop(1, "rgba(255,255,255,.22)");
            g!.fillStyle = a;
            g!.beginPath();
            g!.arc(m, m, R, 0, 7);
            g!.fill();

            orb(true);
            link += ((isOn ? 1 : 0) - link) * 0.04;
            if (link > 0.01) route(t);

            if (!calm) raf = requestAnimationFrame(frame);
        }

        const onResize = () => {
            size();
            if (calm) frame(0);
        };
        const onPointerMove = (e: PointerEvent) => {
            if (drag) {
                rot -= (e.clientX - drag[0]) * 0.006;
                tilt = Math.max(-1, Math.min(1, tilt + (e.clientY - drag[1]) * 0.004));
                drag = [e.clientX, e.clientY];
            }
        };
        const onPointerUp = () => {
            drag = null;
        };
        const onDown = (e: PointerEvent) => {
            drag = [e.clientX, e.clientY];
            e.preventDefault();
        };

        window.addEventListener("resize", onResize);
        window.addEventListener("pointermove", onPointerMove);
        window.addEventListener("pointerup", onPointerUp);
        window.addEventListener("pointercancel", onPointerUp);
        G.addEventListener("pointerdown", onDown);
        size();
        frame(0);

        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener("resize", onResize);
            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("pointerup", onPointerUp);
            window.removeEventListener("pointercancel", onPointerUp);
            G.removeEventListener("pointerdown", onDown);
        };
    }, []);

    // Смена протокола в демо-режиме
    useEffect(() => {
        if (!on) return;
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (calm) return;
        const iv = setInterval(() => setProtoIndex(i => (i + 1) % PROTOCOLS.length), 1800);
        return () => clearInterval(iv);
    }, [on]);

    // Демо-показатели пинга и скорости
    useEffect(() => {
        if (!on) return;
        const tick = () => {
            const rnd = (a: number, b: number) => Math.round(a + Math.random() * (b - a));
            setLive({ ping: rnd(18, 34), down: rnd(180, 320) });
        };
        tick();
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (calm) return;
        const iv = setInterval(tick, 1100);
        return () => clearInterval(iv);
    }, [on]);

    const toggle = () => {
        const next = !stateRef.current.on;
        stateRef.current.on = next;
        setOn(next);
        if (statusRef.current) {
            statusRef.current.textContent = next
                ? "Туннель построен, IP скрыт."
                : "Не подключено. Ваш IP виден сайтам.";
        }
    };

    const proto = PROTOCOLS[protoIndex];

    return (
        <div className="stage rv">
            <canvas id="globe" ref={canvasRef} aria-label="Вращающийся глобус с маршрутом соединения" />
            <div id="proto" hidden={!on} className={on ? "in" : ""} key={protoIndex}>
                <b>{proto[0]}</b>
                <span>{proto[1]}</span>
                <code>{proto[2]} · демо</code>
            </div>
            <div className="live" id="live" hidden={!on}>
                <span>пинг <b id="lp">{live.ping || "—"}</b> мс</span>
                <span>↓ <b id="ld">{live.down || "—"}</b> Мбит/с</span>
                <em>демо</em>
            </div>
            <div className={`status${on ? "" : ""}`} id="status" ref={statusRef} aria-live="polite">
                Не подключено. Ваш IP виден сайтам.
            </div>
            <button type="button" className="btn" id="go" onClick={toggle} aria-pressed={on}>
                {on ? "Отключиться" : "Подключиться (демо)"}
            </button>
        </div>
    );
}
