import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import { getPlansServer } from "@/lib/plans";
import LoginClient from "./LoginClient";

export const metadata: Metadata = {
    title: "Вход и регистрация",
    description:
        "Войдите в личный кабинет ArionVPN или создайте аккаунт. Новым пользователям — 3 дня бесплатного доступа на 2 устройства.",
    alternates: { canonical: "/login" },
    robots: { index: true, follow: true }
};

export default async function LoginPage({searchParams}: {searchParams: Promise<{plan?: string; devices?: string}>}) {
    const [{plan,devices}, data] = await Promise.all([searchParams, getPlansServer()]);
    const selected = Object.values(data.plans).find(item => item.id === plan);
    const count = Number(devices);
    const requested = selected && Number.isInteger(count) && count > 0 && count <= selected.devices ? count : undefined;
    return (
        <>
            <SiteNav />
            <main id="top">
                <div className="wrap">
                    <LoginClient selected={selected} requested={requested} trialDays={data.trialDays ?? 3} trialDevices={data.trialDeviceLimit ?? 2} />
                </div>
            </main>
            <SiteFooter />
        </>
    );
}
