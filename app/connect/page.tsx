import type { Metadata } from "next";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";
import ConnectClient from "./ConnectClient";

export const metadata: Metadata = {
    title: "Как подключиться",
    description:
        "Подключение ArionVPN за пару минут: установите Happ (подойдут также v2rayTun, INCY и FlClashX), добавьте ссылку подписки или отсканируйте QR-код и нажмите «Подключиться».",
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
                        <h1>Подключение ArionVPN</h1>
                        <p>Настройка в приложении Happ займёт около двух минут.</p>
                    </div>
                    <ConnectClient subUrl={typeof u === "string" ? u : ""} />
                </div>
            </main>
            <SiteFooter />
        </>
    );
}
