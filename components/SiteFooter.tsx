import Link from "next/link";
import { BOT_USERNAME } from "@/lib/site";

export default function SiteFooter() {
    const year = new Date().getFullYear();
    return (
        <div className="wrap">
            <footer className="ft">
                <div className="ftg">
                    <div>
                        <div className="logo">ARION</div>
                        <p>Уйдите в тень. Интернет останется.</p>
                        <p className="footer-bot">VPN на протоколах VLESS + Reality, gRPC, XHTTP и Hysteria2.</p>
                    </div>
                    <div>
                        <h4>Разделы</h4>
                        <Link href="/#how">Как работает</Link>
                        <Link href="/#tech">Технологии</Link>
                        <Link href="/pricing">Тарифы</Link>
                        <Link href="/faq">Вопросы</Link>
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
                        <Link href="/privacy">Политика конфиденциальности</Link>
                        <Link href="/terms">Пользовательское соглашение</Link>
                    </div>
                </div>
                <div className="ftb">
                    <span>© {year} ArionVPN. Все права защищены.</span>
                    <a className="up" href="#top">
                        Наверх ↑
                    </a>
                </div>
            </footer>
        </div>
    );
}
