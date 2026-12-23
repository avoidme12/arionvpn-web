import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import LoginClient from "./LoginClient";

export const metadata: Metadata = {
    title: "Вход и регистрация",
    description:
        "Войдите в личный кабинет ArionVPN или создайте аккаунт. Новым пользователям — 3 дня бесплатного доступа на 2 устройства.",
    alternates: { canonical: "/login" },
    robots: { index: true, follow: true }
};

export default function LoginPage() {
    return (
        <>
            <SiteNav />
            <main id="top">
                <div className="wrap">
                    <LoginClient />
                </div>
            </main>
            <SiteFooter />
        </>
    );
}
