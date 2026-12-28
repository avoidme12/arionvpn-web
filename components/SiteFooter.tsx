import Link from "next/link";
import ArionLogo from "@/components/ArionLogo";
import { BOT_USERNAME } from "@/lib/site";

export default function SiteFooter() {
    const year = new Date().getFullYear();
    return (
        <div className="wrap">
            <footer className="ft">
                <div className="ftg">
                    <div>
                        <div className="logo logo-mark">
                            <ArionLogo decorative />
                            <span>ArionVPN</span>
                        </div>
                        <p>Уйдите в тень. Интернет останется.</p>
                        <p className="footer-bot">VLESS + Reality, gRPC, XHTTP и Hysteria2.</p>
                    </div>
                    <div>
                        <h4>Разделы</h4>
                        <Link href="/#how">Как работает</Link>
                        <Link href="/#tech">Технологии</Link>
                        <Link href="/#price">Тарифы</Link>
                        <Link href="/#faq">Вопросы</Link>
                    </div>
                    <div>
                        <h4>Аккаунт</h4>
                        <Link href="/login">Войти</Link>
                        <Link href="/dashboard">Личный кабинет</Link>
                        <Link href="/connect">Подключение</Link>
                        {BOT_USERNAME ? (
                            <a href={`https://t.me/${BOT_USERNAME}`} target="_blank" rel="noopener noreferrer">
                                Telegram-бот
                            </a>
                        ) : null}
                    </div>
                    <div>
                        <h4>Документы</h4>
                        <Link href="/privacy">Политика обработки персональных данных</Link>
                        <Link href="/consent">Согласие на обработку персональных данных</Link>
                        <Link href="/cookies">Политика использования cookie</Link>
                        <Link href="/terms">Пользовательское соглашение (Оферта)</Link>
                        <Link href="/requisites">Реквизиты и условия оплаты</Link>
                    </div>
                </div>
                <div className="ftb">
                    <div>
                        <span>© {year} ArionVPN. Все права защищены.</span>
                        <p className="ft-legal">
                            Самозанятый, плательщик налога на профессиональный доход Захаров Дмитрий Семёнович · ИНН 272101019241 ·{" "}
                            <a href="mailto:avoidme12@yandex.ru">avoidme12@yandex.ru</a>
                        </p>
                    </div>
                    <a className="up" href="#top">
                        Наверх ↑
                    </a>
                </div>
            </footer>
        </div>
    );
}
