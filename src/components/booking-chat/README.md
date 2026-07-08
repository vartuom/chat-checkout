# BookingChat

Пошаговый чат для записи на медицинскую услугу. Пользователь отвечает на вопросы бота кнопками и кастомными виджетами; все ответы остаются в истории чата.

**Точка входа в приложении:** `src/pages/chat.tsx`  
**Публичный API модуля:** `index.ts`

---

## Быстрый старт

```tsx
import {
  BookingChat,
  BookingFlowProvider,
  useBookingFlowContext,
} from "@/components/booking-chat";

function Page() {
  return (
    <BookingFlowProvider>
      <header>
        <RestartButton /> {/* useBookingFlowContext().restart */}
      </header>
      <BookingChat />
    </BookingFlowProvider>
  );
}
```

`BookingChat` **обязательно** рендерится внутри `BookingFlowProvider`.

---

## Структура файлов

```
booking-chat/
├── README.md                    ← этот файл
├── index.ts                     ← публичные экспорты
├── types.ts                     ← все типы: StepId, BookingState, ChatMessage…
├── BookingChat.tsx              ← рендер чата (сообщения + inline-контролы)
├── BookingChat.module.css       ← стили чата, кнопок, модалок, карточек
│
├── hooks/
│   ├── useBookingFlow.ts        ← ядро: состояние, навигация, сообщения
│   ├── BookingFlowProvider.tsx  ← React Context провайдер
│   └── useAsyncData.ts          ← loading/error/retry для async-шагов
│
├── steps/
│   └── stepDefinitions.ts       ← РЕЕСТР ШАГОВ (порядок, вопросы, skip-логика)
│
├── custom/                      ← UI каждого шага (кнопки, модалки, карточки)
│   ├── CityStep.tsx
│   ├── DateStep.tsx
│   ├── MetroStep.tsx
│   ├── ClinicSearchStep.tsx
│   └── ConfirmationStep.tsx
│
├── ui/                          ← переиспользуемые UI-примитивы
│   ├── ChatMessage.tsx
│   ├── ChatButton.tsx
│   ├── BackButton.tsx
│   ├── Modal.tsx
│   ├── Loader.tsx
│   ├── EmptyState.tsx
│   └── ErrorState.tsx
│
├── api/
│   └── mockApi.ts               ← заглушки бэкенда (500мс задержка)
│
└── utils/
    ├── formatDate.ts            ← «сегодня», «завтра», «15 июля»
    └── formatBookingSummary.ts  ← итоговое сообщение после записи
```

---

## Архитектура

```mermaid
flowchart TD
  Page["chat.tsx"] --> Provider["BookingFlowProvider"]
  Provider --> Hook["useBookingFlow"]
  Hook --> State["BookingState + messages + phase"]
  Hook --> Registry["stepDefinitions.ts"]
  Provider --> Chat["BookingChat"]
  Chat --> Messages["ChatMessage[]"]
  Chat --> Inline["StepComponent под активным вопросом"]
  Registry --> Custom["custom/*Step.tsx"]
  Custom --> Async["useAsyncData"]
  Custom --> API["api/mockApi.ts"]
  Custom --> Ctx["useBookingFlowContext()"]
```

### Разделение ответственности

| Слой | Файл | Отвечает за |
|------|------|-------------|
| Flow engine | `useBookingFlow.ts` | Состояние, переходы, история сообщений |
| Реестр шагов | `stepDefinitions.ts` | Порядок, тексты вопросов, `shouldSkip` |
| Рендер чата | `BookingChat.tsx` | Сообщения, inline-контролы, автоскролл |
| UI шага | `custom/*.tsx` | Взаимодействие пользователя на конкретном шаге |
| Данные | `api/mockApi.ts` | Запросы к бэкенду (сейчас моки) |
| Типы | `types.ts` | Контракты — менять при добавлении полей |

---

## Как работает flow

### Фазы (`FlowPhase`)

| Фаза | Описание |
|------|----------|
| `steps` | Линейные шаги: city → date → metro → clinics |
| `confirmation` | Подтверждение после выбора клиники |
| `completed` | Запись завершена, контролы скрыты |

### Порядок линейных шагов (`STEP_ORDER`)

```
city → date → metro → clinics
```

Шаг `metro` пропускается, если `cityHasMetro(city) === false` (см. `mockApi.ts`).

Шаг `confirmation` **не входит** в `STEP_ORDER` — активируется через `selectClinic()`.

### Inline-рендеринг контролов

Кнопки и виджеты отображаются **прямо под активным вопросом бота**, а не внизу экрана.

Механизм (`BookingChat.tsx`):
1. У bot-сообщений с вопросом есть `stepId`
2. Активный шаг = `confirmation` (если `phase === "confirmation"`) или `currentStepId`
3. Контролы рендерятся под **последним** bot-сообщением с этим `stepId`
4. После ответа пользователя контролы исчезают (остаётся только текст в истории)

### История сообщений

- **User-сообщения** — всегда текст ответа (`"Да"`, `"Москва"`, `"Медси, 19:00"`)
- **Bot-сообщения** — вопросы (`stepId` задан) или финальная сводка (без `stepId`)
- При «Назад» удаляются ответ пользователя на текущий шаг и все сообщения ниже; остаётся вопрос шага, к которому вернулись

---

## Состояние (`BookingState`)

```ts
interface BookingState {
  city: string;              // по умолчанию «Москва»
  preferredDate: Date | null;
  metro: string | null;      // null = «Любое»
  selectedClinic: Clinic | null;
  selectedTime: string | null; // null = «ближайшее доступное»
}
```

При добавлении нового поля:
1. Обновить `types.ts` → `BookingState`
2. Обновить `INITIAL_STATE` в `useBookingFlow.ts`
3. Передавать через `completeStep(answer, { newField })` или `selectClinic`
4. При необходимости — `formatBookingSummary.ts`

---

## API контекста (`useBookingFlowContext`)

| Метод | Когда вызывать |
|-------|----------------|
| `completeStep(answer, updates?)` | Пользователь завершил линейный шаг |
| `selectClinic(clinic, time?)` | Выбрана клиника / слот времени |
| `confirmBooking()` | Подтверждение записи |
| `backToClinics()` | «Назад к выбору клиник» |
| `changeTime()` | «Изменить время» |
| `goBack()` | Кнопка «← Назад» |
| `restart()` | «Начать сначала» — полный сброс |
| `addUserMessage(text)` | Добавить user-сообщение вручную |
| `addBotMessage(text, stepId?)` | Добавить bot-сообщение вручную |

### Чтение состояния

| Поле | Назначение |
|------|------------|
| `state` | Текущие данные записи |
| `messages` | История чата |
| `currentStepId` | Активный линейный шаг |
| `phase` | Текущая фаза flow |
| `canGoBack` | Показывать ли кнопку «Назад» |

---

## Текущие шаги

| ID | Вопрос | Компонент | Особенности |
|----|--------|-----------|-------------|
| `city` | «Ваш город {city}?» | `CityStep` | Модалка со списком городов (async) |
| `date` | «Когда вам удобно прийти на приём?» | `DateStep` | Сегодня / Завтра / календарь |
| `metro` | «Рядом с каким метро…?» | `MetroStep` | Skip без метро; async-список станций |
| `clinics` | _(без текста в чате)_ | `ClinicSearchStep` | Async-поиск, карточки клиник; лоадер inline |
| `confirmation` | «Записываю в эту клинику… Подтверждаете?» | `ConfirmationStep` | Не в `STEP_ORDER` |

---

## Рецепты изменений (для агентов)

### Добавить новый линейный шаг

1. **`types.ts`** — добавить id в `StepId`
2. **`types.ts`** — добавить поля в `BookingState` (если нужны)
3. **`custom/NewStep.tsx`** — создать компонент с `StepComponentProps`
4. **`steps/stepDefinitions.ts`** — добавить в `LINEAR_STEPS` и `STEP_ORDER`
5. **`useBookingFlow.ts`** — обновить `INITIAL_STATE` (если нужно)
6. **`api/mockApi.ts`** — добавить fetch-функцию (если async)

Шаблон шага:

```tsx
import type { StepComponentProps } from "../types";
import { ChatButton, ChatButtonGroup } from "../ui/ChatButton";

export function NewStep({ onComplete }: StepComponentProps) {
  return (
    <ChatButtonGroup>
      <ChatButton variant="primary" onClick={() => onComplete("Ответ", { /* updates */ })}>
        Ответ
      </ChatButton>
    </ChatButtonGroup>
  );
}
```

### Добавить async-загрузку в шаг

```tsx
const { data, loading, error, retry } = useAsyncData(
  () => fetchSomething(state.field),
  [state.field],
  { enabled: modalOpen }, // загружать только при открытии модалки
);

if (loading) return <Loader />;
if (error) return <ErrorState message={error} onRetry={retry} />;
if (!data?.length) return <EmptyState message="Ничего не найдено" />;
```

### Сделать шаг опциональным

В `stepDefinitions.ts`:

```ts
shouldSkip: (state) => !someCondition(state),
```

Навигация `getNextStepId` / `getPreviousStepId` в `useBookingFlow.ts` уже учитывает `shouldSkip`.

### Подключить реальный бэкенд

Заменить функции в `api/mockApi.ts` (или создать `api/bookingApi.ts`):

- `fetchCities()`
- `fetchMetroStations(city)`
- `searchClinics({ city, date, metro })`

**Не менять** сигнатуры без обновления вызовов в `custom/*.tsx`.

### Изменить текст вопроса

→ `steps/stepDefinitions.ts` → `getQuestion`

### Изменить итоговое сообщение после записи

→ `utils/formatBookingSummary.ts`

### Изменить города / клиники / метро (моки)

→ `api/mockApi.ts` → константы `CITIES`, `METRO_BY_CITY`, `CLINICS`

### Изменить стили

→ `BookingChat.module.css` (компонент)  
→ `src/styles/Chat.module.css` (обёртка страницы: header, restart)

### Добавить кнопку в шапку (как «Начать сначала»)

→ Страница-обёртка (`chat.tsx`): `useBookingFlowContext()` внутри `BookingFlowProvider`

---

## Async-паттерн (`useAsyncData`)

```ts
const { data, loading, error, retry } = useAsyncData(fetcher, deps, { enabled });
```

| Состояние | UI-компонент |
|-----------|--------------|
| `loading` | `<Loader />` |
| `error` | `<ErrorState onRetry={retry} />` |
| пустой `data` | `<EmptyState />` |
| данные есть | основной UI |

Опция `enabled: false` — не делать запрос (например, пока модалка закрыта).

---

## Навигация «Назад»

| Текущая позиция | Поведение `goBack()` |
|-----------------|----------------------|
| `confirmation` | → шаг `clinics`; удаляются выбор клиники и вопрос подтверждения |
| Линейный шаг | → предыдущий непропущенный шаг; удаляются ответ на него и всё ниже |
| `city` | Назад недоступен (`canGoBack === false`) |

При возврате также сбрасывается `BookingState` для полей последующих шагов (`getStateResetForStep`).

`backToClinics()` и `changeTime()` — аналогично обрезают сообщения подтверждения, затем добавляют user-сообщение с выбором.

---

## Важные ограничения (не ломать)

1. **Не рендерить контролы вне `BookingChat`** — inline-логика завязана на `stepId` сообщений
2. **Не удалять `stepId` у bot-вопросов** — иначе контролы не появятся под вопросом
3. **`confirmation` не добавлять в `STEP_ORDER`** — у него отдельная активация через `selectClinic`
4. **`completeStep` всегда добавляет user-сообщение** — не дублировать `addUserMessage` до вызова
5. **Модалки через `ui/Modal.tsx`** — портал в `document.body`, закрытие по Escape и overlay
6. **Новый шаг = новый id в `StepId`** — иначе TypeScript не поймает ошибки

---

## Диаграмма полного сценария

```mermaid
sequenceDiagram
  participant U as Пользователь
  participant B as Бот
  participant F as useBookingFlow

  B->>U: Ваш город Москва?
  U->>F: completeStep("Да")
  B->>U: Когда вам удобно прийти?
  U->>F: completeStep("Сегодня", { preferredDate })
  B->>U: Рядом с каким метро?
  U->>F: completeStep("Любое", { metro: null })
  B->>U: (лоадер + карточки клиник)
  U->>F: selectClinic(clinic, "19:00")
  B->>U: Записываю… Подтверждаете?
  U->>F: confirmBooking()
  B->>U: Сводка записи (formatBookingSummary)
```

---

## Публичные экспорты (`index.ts`)

```ts
// Компоненты
BookingChat
BookingFlowProvider

// Хуки
useBookingFlow          // внутренний, для Provider
useBookingFlowContext   // для шагов и обёртки страницы
useAsyncData

// Типы
BookingState, ChatMessage, Clinic, StepId, StepDefinition, StepComponentProps
```

---

## Чеклист перед PR / изменением

- [ ] Новый шаг добавлен в `StepId` и `stepDefinitions.ts`
- [ ] `BookingState` и `INITIAL_STATE` синхронизированы
- [ ] Async-шаг обрабатывает loading / error / empty
- [ ] Ответ пользователя попадает в чат через `completeStep` или `addUserMessage`
- [ ] `shouldSkip` проверен для опциональных шагов
- [ ] `formatBookingSummary` обновлён при новых полях записи
- [ ] `npm run build` проходит без ошибок
