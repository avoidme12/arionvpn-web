import type { Metadata } from "next";
import { Suspense } from "react";
import DashboardClient from "./DashboardClient";

export const metadata: Metadata = {
    title: "Личный кабинет",
    description: "Управление подпиской ArionVPN: срок действия, устройства, продление и поддержка.",
    alternates: { canonical: "/dashboard" },
    robots: { index: false, follow: false }
};

export default function DashboardPage() {
    return (
        <Suspense fallback={<div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>Загрузка…</div>}>
            <DashboardClient />
        </Suspense>
    );
}
