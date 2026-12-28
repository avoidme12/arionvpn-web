import type { Metadata } from "next";
import Link from "next/link";
import SiteNav from "@/components/SiteNav";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
    title: "Политика использования файлов cookie",
    description:
        "Какие файлы cookie и локальные хранилища использует сайт ArionVPN, для чего они нужны и как ими управлять.",
    alternates: { canonical: "/cookies" }
};

export default function CookiesPage() {
    return (
        <>
            <SiteNav />
            <main id="top">
                <div className="wrap">
                    <article className="prose" style={{ padding: "64px 0 90px" }}>
                        <h1>Политика использования файлов cookie</h1>
                        <p className="lead">
                            Мы используем файлы cookie, чтобы улучшить работу сайта. Ниже — какие именно данные
                            сохраняются в браузере и для чего.
                        </p>

                        <details className="contents">
                            <summary>Содержание</summary>
                            <a href="#part-1">1. Что такое cookie</a>
                            <a href="#part-2">2. Какие cookie использует ArionVPN</a>
                            <a href="#part-3">3. Чего мы не используем</a>
                            <a href="#part-4">4. Уведомление о cookie</a>
                            <a href="#part-5">5. Как управлять cookie</a>
                            <a href="#part-6">6. Связанные документы</a>
                        </details>

                        <h2 id="part-1">1. Что такое cookie</h2>
                        <p>
                            Cookie — небольшие текстовые файлы, которые сайт сохраняет в браузере. Они позволяют
                            запоминать действия пользователя между запросами (например, авторизацию в личном кабинете).
                        </p>

                        <h2 id="part-2">2. Какие cookie использует ArionVPN</h2>
                        <ul>
                            <li>
                                <b>arion_session</b> — технически необходимый cookie сессии для входа в личный кабинет.
                                Устанавливается только после авторизации, действует до 30 дней (или до выхода из
                                аккаунта), содержит случайный токен сессии. Атрибуты: HttpOnly, SameSite=Lax, Path=/.
                                Не используется для рекламного профилирования.
                            </li>
                        </ul>
                        <p>
                            Дополнительно в localStorage браузера сохраняется служебное значение:
                        </p>
                        <ul>
                            <li><b>arion_cookie_notice</b> — признак того, что вы закрыли уведомление о cookie.</li>
                        </ul>

                        <h2 id="part-3">3. Чего мы не используем</h2>
                        <ul>
                            <li>рекламных и маркетинговых cookie;</li>
                            <li>сторонних систем веб-аналитики (Google Analytics, Google Tag Manager, Яндекс.Метрика и т.п.);</li>
                            <li>передачи данных cookie третьим лицам для рекламы и профилирования.</li>
                        </ul>

                        <h2 id="part-4">4. Уведомление о cookie</h2>
                        <p>
                            При первом посещении сайта показывается уведомление «Мы используем файлы cookie, чтобы
                            улучшить работу сайта» с кнопкой подтверждения. Закрытие уведомления сохраняется в вашем
                            браузере локально и не передаётся на сервер.
                        </p>

                        <h2 id="part-5">5. Как управлять cookie</h2>
                        <p>
                            Вы можете удалить сохранённые cookie или запретить их в настройках браузера. Отключение
                            технически необходимого cookie сессии приведёт к невозможности входа в личный кабинет.
                            Очистка localStorage сбросит только служебные признаки интерфейса.
                        </p>

                        <h2 id="part-6">6. Связанные документы</h2>
                        <ul>
                            <li><Link href="/privacy">Политика обработки персональных данных</Link></li>
                            <li><Link href="/consent">Согласие на обработку персональных данных</Link></li>
                            <li><Link href="/terms">Пользовательское соглашение (Оферта)</Link></li>
                        </ul>
                        <p>
                            Вопросы по обработке данных: <a href="mailto:avoidme12@yandex.ru">avoidme12@yandex.ru</a>.
                            Дата публикации редакции: 27 декабря 2026 года.
                        </p>
                    </article>
                </div>
            </main>
            <SiteFooter />
        </>
    );
}
