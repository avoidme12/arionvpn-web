export type Tier = {
    id: string;
    name: string;
    devices: number;
    tagline: string;
    description: string;
    popular: boolean;
};

export type Period = {
    id: string;
    days: number;
    label: string;
    months: number;
    discount: number;
};

export type Plan = {
    id: string;
    tier: string;
    tierName: string;
    period: string;
    periodLabel: string;
    days: number;
    months: number;
    price: number;
    perMonth: number;
    devices: number;
    label: string;
    shortLabel: string;
};

export type PlansData = {
    tiers: Tier[];
    periods: Period[];
    plans: Record<string, Plan>;
    payments?: { yookassa: boolean; cryptobot: boolean };
    trialDays?: number;
    trialDeviceLimit?: number;
};

export const FALLBACK_PLANS: PlansData = {
    tiers: [
        { id: "solo", name: "Старт", devices: 2, tagline: "2 устройства", description: "Телефон и ноутбук для одного человека", popular: false },
        { id: "duo", name: "Комфорт", devices: 4, tagline: "4 устройства", description: "Телефон, ноутбук, планшет и ТВ", popular: true },
        { id: "family", name: "Семья", devices: 6, tagline: "6 устройств", description: "Вся семья: телефоны, ПК и ТВ", popular: false }
    ],
    periods: [
        { id: "1m", days: 30, label: "1 месяц", months: 1, discount: 0 },
        { id: "3m", days: 90, label: "3 месяца", months: 3, discount: 10 },
        { id: "6m", days: 180, label: "6 месяцев", months: 6, discount: 16 },
        { id: "12m", days: 365, label: "12 месяцев", months: 12, discount: 28 }
    ],
    plans: {
        solo_1m: { id: "solo_1m", tier: "solo", tierName: "Старт", period: "1m", periodLabel: "1 месяц", days: 30, months: 1, price: 150, perMonth: 150, devices: 2, label: "Старт · 1 месяц · 2 устройства", shortLabel: "Старт · 1 месяц" },
        solo_3m: { id: "solo_3m", tier: "solo", tierName: "Старт", period: "3m", periodLabel: "3 месяца", days: 90, months: 3, price: 405, perMonth: 135, devices: 2, label: "Старт · 3 месяца · 2 устройства", shortLabel: "Старт · 3 месяца" },
        solo_6m: { id: "solo_6m", tier: "solo", tierName: "Старт", period: "6m", periodLabel: "6 месяцев", days: 180, months: 6, price: 720, perMonth: 120, devices: 2, label: "Старт · 6 месяцев · 2 устройства", shortLabel: "Старт · 6 месяцев" },
        solo_12m: { id: "solo_12m", tier: "solo", tierName: "Старт", period: "12m", periodLabel: "12 месяцев", days: 365, months: 12, price: 1260, perMonth: 105, devices: 2, label: "Старт · 12 месяцев · 2 устройства", shortLabel: "Старт · 12 месяцев" },
        duo_1m: { id: "duo_1m", tier: "duo", tierName: "Комфорт", period: "1m", periodLabel: "1 месяц", days: 30, months: 1, price: 250, perMonth: 250, devices: 4, label: "Комфорт · 1 месяц · 4 устройства", shortLabel: "Комфорт · 1 месяц" },
        duo_3m: { id: "duo_3m", tier: "duo", tierName: "Комфорт", period: "3m", periodLabel: "3 месяца", days: 90, months: 3, price: 675, perMonth: 225, devices: 4, label: "Комфорт · 3 месяца · 4 устройства", shortLabel: "Комфорт · 3 месяца" },
        duo_6m: { id: "duo_6m", tier: "duo", tierName: "Комфорт", period: "6m", periodLabel: "6 месяцев", days: 180, months: 6, price: 1200, perMonth: 200, devices: 4, label: "Комфорт · 6 месяцев · 4 устройства", shortLabel: "Комфорт · 6 месяцев" },
        duo_12m: { id: "duo_12m", tier: "duo", tierName: "Комфорт", period: "12m", periodLabel: "12 месяцев", days: 365, months: 12, price: 2100, perMonth: 175, devices: 4, label: "Комфорт · 12 месяцев · 4 устройства", shortLabel: "Комфорт · 12 месяцев" },
        family_1m: { id: "family_1m", tier: "family", tierName: "Семья", period: "1m", periodLabel: "1 месяц", days: 30, months: 1, price: 350, perMonth: 350, devices: 6, label: "Семья · 1 месяц · 6 устройств", shortLabel: "Семья · 1 месяц" },
        family_3m: { id: "family_3m", tier: "family", tierName: "Семья", period: "3m", periodLabel: "3 месяца", days: 90, months: 3, price: 945, perMonth: 315, devices: 6, label: "Семья · 3 месяца · 6 устройств", shortLabel: "Семья · 3 месяца" },
        family_6m: { id: "family_6m", tier: "family", tierName: "Семья", period: "6m", periodLabel: "6 месяцев", days: 180, months: 6, price: 1680, perMonth: 280, devices: 6, label: "Семья · 6 месяцев · 6 устройств", shortLabel: "Семья · 6 месяцев" },
        family_12m: { id: "family_12m", tier: "family", tierName: "Семья", period: "12m", periodLabel: "12 месяцев", days: 365, months: 12, price: 2940, perMonth: 245, devices: 6, label: "Семья · 12 месяцев · 6 устройств", shortLabel: "Семья · 12 месяцев" }
    },
    payments: { yookassa: false, cryptobot: false },
    trialDays: 3,
    trialDeviceLimit: 2
};

export async function getPlansServer(): Promise<PlansData> {
    const apiInternal = process.env.API_INTERNAL_URL || "http://127.0.0.1:3060";
    try {
        const res = await fetch(`${apiInternal}/api/web/plans`, { next: { revalidate: 300 } });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as PlansData;
        if (!data?.plans || !data?.tiers || !data?.periods) throw new Error("bad payload");
        return data;
    } catch {
        return FALLBACK_PLANS;
    }
}

export const RUB = (n: number) => `${Math.round(n).toLocaleString("ru-RU")} ₽`;
