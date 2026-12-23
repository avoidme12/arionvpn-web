import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import ConnectClient from "./ConnectClient";

export const metadata: Metadata = {
    title: "Как подключиться",
    description:
        "Подключение ArionVPN за пару минут: установите Happ, добавьте ссылку подписки или отсканируйте QR-код и нажмите «Подключиться».",
    alternates: { canonical: "/connect" }
};

export default async function ConnectPage({ searchParams }: { searchParams: Promise<{ u?: string }> }) {
    const { u } = await searchParams;
    return (
        <>
            <SiteNav />
            <main id="top">
                <div className="wrap">
                    <div className="page-hero">
                        <div className="eyebrow">SETUP · 2 МИНУТЫ</div>
                        <h1>Подключение ArionVPN</h1>
                        <p>Установите приложение Happ, добавьте подписку и включите соединение одной кнопкой.</p>
                    </div>
                    <ConnectClient subUrl={typeof u === "string" ? u : ""} />
                </div>
            </main>
            <SiteFooter />
        </>
    );
}
