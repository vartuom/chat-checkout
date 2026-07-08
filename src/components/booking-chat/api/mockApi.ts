import type { CityOption, Clinic, MetroStation } from "../types";

const API_DELAY = 500;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const CITIES: CityOption[] = [
  { id: "moscow", name: "Москва", hasMetro: true },
  { id: "spb", name: "Санкт-Петербург", hasMetro: true },
  { id: "novosibirsk", name: "Новосибирск", hasMetro: true },
  { id: "ekb", name: "Екатеринбург", hasMetro: false },
  { id: "kazan", name: "Казань", hasMetro: true },
  { id: "nn", name: "Нижний Новгород", hasMetro: true },
  { id: "samara", name: "Самара", hasMetro: false },
  { id: "rostov", name: "Ростов-на-Дону", hasMetro: false },
  { id: "krasnodar", name: "Краснодар", hasMetro: false },
  { id: "voronezh", name: "Воронеж", hasMetro: false },
];

const METRO_BY_CITY: Record<string, MetroStation[]> = {
  Москва: [
    { id: "sokol", name: "Сокольники", line: "Красная" },
    { id: "arbatskaya", name: "Арбатская", line: "Синяя" },
    { id: "kitay", name: "Китай-город", line: "Оранжевая" },
    { id: "belorusskaya", name: "Белорусская", line: "Зелёная" },
    { id: "kurskaya", name: "Курская", line: "Кольцевая" },
    { id: "vdnh", name: "ВДНХ", line: "Оранжевая" },
    { id: "tverskaya", name: "Тверская", line: "Зелёная" },
    { id: "park-kultury", name: "Парк культуры", line: "Красная" },
  ],
  "Санкт-Петербург": [
    { id: "nevsky", name: "Невский проспект", line: "Синяя" },
    { id: "sennaya", name: "Сенная", line: "Синяя" },
    { id: "pl-vosstaniya", name: "Площадь Восстания", line: "Красная" },
    { id: "gostiny", name: "Гостиный двор", line: "Зелёная" },
    { id: "petrogradskaya", name: "Петроградская", line: "Синяя" },
    { id: "primorskaya", name: "Приморская", line: "Фиолетовая" },
  ],
  Новосибирск: [
    { id: "pl-lenina", name: "Площадь Ленина", line: "Красная" },
    { id: "oktyabrskaya", name: "Октябрьская", line: "Красная" },
    { id: "rechnoy", name: "Речной вокзал", line: "Красная" },
    { id: "studencheskaya", name: "Студенческая", line: "Красная" },
  ],
  Казань: [
    { id: "kremlevskaya", name: "Кремлёвская", line: "Красная" },
    { id: "pl-tukaya", name: "Площадь Тукая", line: "Красная" },
    { id: "sukonnaya", name: "Суконная слобода", line: "Красная" },
  ],
  "Нижний Новгород": [
    { id: "moskovskaya", name: "Московская", line: "Красная" },
    { id: "gorkovskaya", name: "Горьковская", line: "Красная" },
    { id: "pl-lenina-nn", name: "Площадь Ленина", line: "Красная" },
  ],
};

const CLINICS: Clinic[] = [
  {
    id: "medsi-1",
    name: "Медси на Красной Пресне",
    address: "ул. Красная Пресня, 16",
    metro: "Белорусская",
    rating: 4.8,
    availableSlots: ["10:00", "14:30", "19:00"],
  },
  {
    id: "invitro-1",
    name: "Инвитро",
    address: "Ленинградский проспект, 39",
    metro: "Аэропорт",
    rating: 4.6,
    availableSlots: ["09:30", "12:00", "17:45"],
  },
  {
    id: "gemotest-1",
    name: "Гемотест",
    address: "ул. Профсоюзная, 104",
    metro: "Коньково",
    rating: 4.4,
  },
  {
    id: "kdc-1",
    name: "КДЦ «Президент»",
    address: "ул. Большая Якиманка, 56",
    metro: "Октябрьская",
    rating: 4.9,
    availableSlots: ["11:00", "15:30"],
  },
  {
    id: "family-1",
    name: "Семейный доктор",
    address: "ул. Маршала Жукова, 2",
    rating: 4.5,
  },
];

export async function fetchCities(): Promise<CityOption[]> {
  await delay(API_DELAY);
  return CITIES;
}

export async function fetchMetroStations(city: string): Promise<MetroStation[]> {
  await delay(API_DELAY);
  return METRO_BY_CITY[city] ?? [];
}

export interface ClinicSearchParams {
  city: string;
  date: Date;
  metro: string | null;
}

export async function searchClinics(
  params: ClinicSearchParams,
): Promise<Clinic[]> {
  await delay(API_DELAY);
  void params;
  return CLINICS;
}

export function cityHasMetro(cityName: string): boolean {
  return CITIES.find((c) => c.name === cityName)?.hasMetro ?? false;
}
