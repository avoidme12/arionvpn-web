import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";

export default function NotFound() {
    return (
        <>
            <SiteNav />
            <main id="top">
                <div className="wrap">
                    <div className="page-hero" style={{ padding: "120px 0 60px" }}>
                        <div className="eyebrow">404</div>
                        <h1>Страница ушла в тень</h1>
                        <p>Такой страницы нет или она была перемещена.</p>
                        <div className="row-actions center" style={{ justifyContent: "center", marginTop: 28 }}>
                            <Link className="btn" href="/">На главную</Link>
                            <Link className="btn alt" href="/dashboard">Личный кабинет</Link>
                        </div>
                    </div>
                </div>
            </main>
            <SiteFooter />
        </>
    );
}
