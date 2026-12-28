# ArionVPN — Web

Сайт и личный кабинет ArionVPN на Next.js 16 (App Router) с SEO-оптимизацией и подключением к API.

**Live preview:** https://arionvpn-web.vercel.app

## Возможности

- Лендинг с анимированным глобусом, тарифами, сравнением «без VPN / с ArionVPN», FAQ
- Регистрация, вход по логину/email, вход по коду из письма
- Синхронизация аккаунта с Telegram-ботом по коду
- Личный кабинет: статус подписки, ссылка подписки и QR-код, Happ-подключение,
  устройства и сброс, промокоды и рефералы, тикеты поддержки, продление
- Страница подключения Happ (QR, копирование ссылки, `happ://add/...`)
- Страницы: `/pricing`, `/faq`, `/connect`, `/login`, `/dashboard`, `/privacy`, `/consent`, `/cookies`, `/terms`, `/requisites`, 404
- Документы по персональным данным: Политика обработки ПД, Согласие на обработку ПД, Политика cookie; баннер cookie и галочка согласия в формах
- SEO: метаданные, canonical, Open Graph, Twitter Card, `og-image.png`,
  JSON-LD (Organization, WebSite, SoftwareApplication, OfferCatalog, FAQPage),
  `robots.txt`, `sitemap.xml`, `manifest.webmanifest`
- SSR-контент на всех публичных страницах, адаптив для мобильных, `prefers-reduced-motion`

## Стек

- Next.js 16 (App Router, TypeScript)
- React 19
- CSS без UI-библиотек, `next/font` (Space Grotesk, Inter, JetBrains Mono)
- `qrcode` для QR-кодов подписки
- Деплой: Vercel

## Локальная разработка

```bash
npm ci
cp .env.example .env.local
# указать NEXT_PUBLIC_SITE_URL, NEXT_PUBLIC_BOT_USERNAME, API_INTERNAL_URL
npm run dev
```

Сайт: http://localhost:3061

## Переменные окружения

| Переменная | Назначение |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | Публичный URL сайта (canonical, OG, sitemap) |
| `NEXT_PUBLIC_BOT_USERNAME` | Username Telegram-бота без `@` |
| `API_INTERNAL_URL` | Адрес API для rewrites `/api/*` и `/uploads/*` |

## Деплой на Vercel

1. Импортировать репозиторий в Vercel (framework: Next.js, root: `./`).
2. Задать переменные окружения `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_BOT_USERNAME`,
   `API_INTERNAL_URL`.
3. Deploy.

`next.config.ts` проксирует `/api/:path*` и `/uploads/:path*` на `API_INTERNAL_URL`,
поэтому браузеры работают с API same-origin, без CORS.

## Структура

```
app/          — страницы и SEO-роуты (robots, sitemap, manifest)
components/   — Starfield, Globe, Pricing, Compare, навигация, футер
lib/          — site-константы, тарифы, FAQ, гео-данные глобуса
public/       — иконка и OG-изображение
```
