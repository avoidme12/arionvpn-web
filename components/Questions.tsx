import Link from "next/link";
import { FAQ_ITEMS } from "@/lib/faq";

const groups = [
    { name:"Первые шаги", id:"start", href:"/connect", link:"Инструкция по подключению" },
    { name:"Подписка и оплата", id:"billing", href:"/#price", link:"Подобрать тариф" },
    { name:"Соединение и защита", id:"network", href:"/#cmp-sec", link:"Сравнить маршруты" },
    { name:"Помощь", id:"help", href:"/dashboard", link:"Поддержка в кабинете" }
];

export default function Questions({ standalone = false }: { standalone?: boolean }) {
    const Title = standalone ? "h1" : "h2";
    const Sub = standalone ? "h2" : "h3";
    return (
        <section className="questions" id="faq" aria-labelledby="questions-title">
            <Title id="questions-title">Частые вопросы</Title>
            {groups.map(group=>(
                <div className="question-set" key={group.name}>
                    <Sub>{group.name}</Sub>
                    <div>
                        {FAQ_ITEMS.filter(item => item.group === group.id).map(item=>(
                            <details key={item.q}>
                                <summary>{item.q}</summary>
                                <p>{item.a}</p>
                                <Link href={group.href}>{group.link}</Link>
                            </details>
                        ))}
                    </div>
                </div>
            ))}
        </section>
    );
}
