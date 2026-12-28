import type { Metadata } from "next";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
    title: "Реквизиты и условия оказания услуг",
    description: "Реквизиты исполнителя ArionVPN, порядок оказания цифровых услуг, оплата, получение доступа и контакты поддержки.",
    alternates: { canonical: "/requisites" }
};

export default function RequisitesPage() {
    return (
        <>
            <SiteNav />
            <main id="top">
                <div className="wrap">
                    <article className="prose" style={{ padding: "64px 0 90px" }}>
                        <h1>Реквизиты и условия оказания услуг</h1>
                        <p className="lead">
                            Контактная и платёжная информация, сведения об исполнителе и порядке получения доступа к
                            сервису ArionVPN.
                        </p>

                        <details className="contents">
                            <summary>Содержание</summary>
                            <a href="#part-1">Исполнитель</a>
                            <a href="#part-2">Услуги и цены</a>
                            <a href="#part-3">Порядок получения услуги</a>
                            <a href="#part-4">Оплата и возврат</a>
                            <a href="#part-5">Контакты</a>
                            <a href="#part-6">Документы</a>
                        </details>

                        <h2 id="part-1">Исполнитель</h2>
                        <ul>
                            <li>Самозанятый, плательщик налога на профессиональный доход — Захаров Дмитрий Семёнович.</li>
                            <li>ИНН: 272101019241.</li>
                            <li>Электронная почта: <a href="mailto:avoidme12@yandex.ru">avoidme12@yandex.ru</a>.</li>
                        </ul>

                        <h2 id="part-2">Услуги и цены</h2>
                        <p>
                            ArionVPN предоставляет доступ к VPN-сервису по подписке. Актуальные тарифы, количество
                            устройств и сроки указаны на странице <Link href="/pricing">«Тарифы»</Link>.
                        </p>
                        <ul>
                            <li>«Старт» — 150 ₽ в месяц, 2 устройства.</li>
                            <li>«Комфорт» — 250 ₽ в месяц, 4 устройства.</li>
                            <li>«Семья» — 350 ₽ в месяц, 6 устройств.</li>
                        </ul>
                        <p>Также доступны периоды 3, 6 и 12 месяцев на условиях, указанных на странице тарифов.</p>

                        <h2 id="part-3">Порядок получения услуги</h2>
                        <p>
                            Услуга является цифровой и оказывается дистанционно. После оплаты подписка активируется
                            автоматически: ссылка на подключение и QR-код появляются в личном кабинете на сайте и в
                            Telegram-боте. Физическая доставка отсутствует; услуга считается полученной в момент
                            активации подписки на оплаченный период.
                        </p>

                        <h2 id="part-4">Оплата и возврат</h2>
                        <p>
                            Оплата производится банковской картой, через СБП или криптовалютой через платёжных
                            провайдеров. Условия оплаты, оказания услуг и возврата средств изложены в{" "}
                            <Link href="/terms">Пользовательском соглашении</Link>. По вопросам возврата обратитесь в
                            поддержку через личный кабинет или Telegram-бота.
                        </p>

                        <h2 id="part-5">Контакты</h2>
                        <p>
                            Поддержка пользователей: <a href="mailto:avoidme12@yandex.ru">avoidme12@yandex.ru</a>,
                            раздел поддержки в <Link href="/dashboard">личном кабинете</Link> и Telegram-бот сервиса.
                        </p>

                        <h2 id="part-6">Документы</h2>
                        <ul>
                            <li><Link href="/terms">Пользовательское соглашение (Оферта)</Link></li>
                            <li><Link href="/privacy">Политика обработки персональных данных</Link></li>
                            <li><Link href="/consent">Согласие на обработку персональных данных</Link></li>
                            <li><Link href="/cookies">Политика использования файлов cookie</Link></li>
                        </ul>
                    </article>
                </div>
            </main>
            <SiteFooter />
        </>
    );
}
