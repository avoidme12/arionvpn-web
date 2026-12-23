export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://45.152.167.121:3061").replace(/\/+$/, "");
export const BOT_USERNAME = (process.env.NEXT_PUBLIC_BOT_USERNAME || "").replace(/^@/, "");
export const SITE_NAME = "ArionVPN";
export const SITE_TITLE = "ArionVPN — ваш трафик остаётся вашим";
export const SITE_DESCRIPTION =
    "ArionVPN шифрует соединение и скрывает ваш IP-адрес от сайтов и владельцев Wi-Fi. Протоколы VLESS + Reality, gRPC, XHTTP и Hysteria2. Включается одной кнопкой.";
export const SITE_KEYWORDS = [
    "VPN",
    "ArionVPN",
    "VLESS Reality",
    "обход блокировок",
    "обход DPI",
    "быстрый VPN",
    "без логов",
    "VPN для Windows",
    "VPN для Android",
    "VPN для iPhone",
    "Hysteria2",
    "XHTTP"
];

export function botUrl(path = "") {
    return BOT_USERNAME ? `https://t.me/${BOT_USERNAME}${path}` : "#";
}
