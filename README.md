# VILLAE ROMANAE 🏛️

[Начать региональную задачу со Strata](AGENTS.md#strata) · [Единый регламент](AGENTS.md) · [Архитектура](ARCHITECTURE.md) · [Предлагаемые изменения](changes/)

Интерактивный атлас археологии Израиля (и Западного берега). Четыре раздела, связанные общим навбаром и языком (RU/EN):

1. **Атлас** (`index.html`) — главная страница Израиля, вход на карту, [Беэр-Шева](https://villae-romanae.com/beersheba.html?lang=ru), [Акко](https://villae-romanae.com/akko.html?lang=ru) и подборки Шарона. Старые ссылки на отдельные виллы сохраняют язык и идентификатор.
2. **Карта объектов** (`sites.html`) — археологические памятники, раскопы и места находок с фильтром по эпохам. Ссылки на районы меняют масштаб. Городские коллекции показывают выбранный город.
3. **Эпохи** (`timeline.html`) — 14 эпох от палеолита по 1000 год н. э. включительно.
4. **Виллы и виды** (`villas.html`) — виллы, дворцы и города с рейтингом видов.

## Как открыть

Общая редакция открывается из `index.html` без сборки. Она использует HTML и [Leaflet](https://leafletjs.com/) с CDN. Нужен интернет (тайлы карт, шрифты, фото с Wikimedia).

Либо локальный сервер:

```bash
python3 -m http.server 8137
# → http://localhost:8137
```

## Что внутри

| Файл | Что |
|---|---|
| `index.html` · `regions/israel/atlas.js` | главная и совместимость со старыми ссылками |
| `villas.html` · `app.js` | карта вилл: маркеры по рейтингу вида, фильтры, попапы |
| `timeline.html` · `timeline.js` | Израильская шкала с редакционной подборкой |
| [engine/timeline.js](engine/timeline.js) | [Шкалы трёх регионов](ARCHITECTURE.md#timelines) · примеры, счётчики и ссылки на карту |
| `sites.html` · `sites.js` | карта археологических объектов с фильтром по эпохам |
| `periods.js` | датасет: 14 археологических периодов (даты, культуры, цвета, RU/EN/he) |
| `data.js` | основная коллекция вилл |
| `sites-data.js` | основная коллекция по эпохам |
| `regions/israel/` | региональные карточки, источники и привязка к обеим картам и шкале. См. [журнал исследований](research/israel/README.md) |
| [engine/publications/runtime.js](engine/publications/runtime.js) | [Каталог и RIS](ARCHITECTURE.md#publication-runtime) · источники в карточках и коллекциях, DOI, страницы PDF и размеры |
| [engine/localization.js](engine/localization.js) | [Языки публикации](ARCHITECTURE.md#languages) · проверка готовности, меню и направление письма |
| [engine/overlay.js](engine/overlay.js) · [engine/subjects.js](engine/subjects.js) | [Привязка планов и связи предметов](ARCHITECTURE.md#overlays) · [Галикарнас](https://villae-romanae.com/bodrum.html?lang=ru&vr=69#hal-plan) · [Термера](https://villae-romanae.com/bodrum.html?lang=ru&vr=69#termera-west) |
| [engine/evidence.cjs](engine/evidence.cjs) | [Источники утверждений и история исправлений](ARCHITECTURE.md#evidence) · `npm run check:evidence` · [пример Ибрейки](docs/decisions/0009-evidence.md) |
| [engine/archaeology.cjs](engine/archaeology.cjs) | [Проверка хронологии и классификаций](ARCHITECTURE.md#chronology) · `npm run check:archaeology` |
| [engine/card.js](engine/card.js) | [Общая карточка карты](ARCHITECTURE.md#cards) · модель, заголовок, описание, датировка и выгрузка библиографии |
| [engine/map.js](engine/map.js) | [Strata для четырёх карт](ARCHITECTURE.md#map-runtime) · поиск, фильтрация, подложки, группы и маркеры |
| `nav.js` | общий навбар + синхронизация языка (событие `vr:langchange`) |
| `styles.css` | тёмная «римская» тема для всех страниц |

## Легенда и навигация

**Карта вилл:** виллы обозначены кружками, дворцы квадратами, города ромбами. Цвет указывает на оценку вида. Для части вилл оценка отсутствует.

**Таймлайн:** эпохи сверху вниз от древних к поздним; цветная полоса = цвет эпохи (те же цвета на карте объектов). Шкала намеренно не линейная — иначе палеолит раздавил бы всё остальное. Выбор редакции ведёт в карточку. Кнопка «Показать на карте» открывает все записи выбранной эпохи.

**Карта объектов:** точка окрашена по главной эпохе объекта; список эпох слева — это и фильтр, и легенда (клик = вкл/выкл эпоху, объект виден, если хотя бы один его период включён). Кнопки «Все»/«Сброс». В попапе — фото, период, цветные чипы всех эпох объекта, как добраться, ссылки, навигация (Google Maps / Waze).

У каждого атласа своя периодизация. На кнопке карты показано полное число мест со следами выбранной эпохи. [Как устроен выбор примеров](docs/decisions/0012-timelines.md) · [Израиль](https://villae-romanae.com/timeline.html?lang=ru) · [Бодрум](https://villae-romanae.com/bodrum-timeline.html?lang=ru) · [Причерноморье](https://villae-romanae.com/pontus-timeline.html?lang=ru)

**Прямые ссылки**

- `villas.html#masada-northern-palace` — выбрать виллу
- `sites.html#site=caesarea-maritima` — выбрать объект
- `sites.html#period=roman` — карта объектов с фильтром по эпохе
- `beersheba.html` и `sites.html#beersheba` — [Беэр-Шева](research/israel/IL-11.md), раскопки, карта и библиография
- `akko.html` и `akko.html#bibliography` — [Акко](research/israel/IL-10.md), схема раскопок, библиография и RIS
- `sites.html#akko` — карта семи карточек коллекции
- `sites.html#sharon` — Шарон на общей карте
- `sites.html?area=sharon#sharon` — только 102 записи Шарона
- `sites.html?access=visit&level=local&type=mosaic&order=alpha` — девять мест с мозаиками по алфавиту
- `sites.html#east` — восточная часть равнины

Указатель района в старой ссылке меняет масштаб и центр. Параметр `area` ограничивает выдачу территорией, городские ссылки включают его автоматически. Сброс очищает условия внутри выбранной области. Кнопка «Весь Израиль» возвращает весь каталог. Поисковый текст хранится во фрагменте адреса. «Скопировать подборку» сохраняет выборку и сортировку, кнопка в карточке делится местом. Подробнее в [проверке v63](research/israel/UI-v63.md).

## Пример данных карты

[Отбор](AGENTS.md#research) · [Региональные особенности](AGENTS.md#regions)

Для базовой коллекции в `sites-data.js` используется массив `ARCH_SITES`.

```js
{
  id: "my-site",                          // уникальный slug, идёт в #site=
  name: { en: "...", ru: "...", he: "..." },
  coords: [31.5, 35.0],                   // [lat, lng]
  periods: ["iron-ii", "roman"],          // все значимые эпохи (id из periods.js)
  mainPeriod: "roman",                    // главная эпоха → цвет маркера
  periodText: { en: "Iron Age – Roman", ru: "Железный век – Рим" },
  region: "north",                        // north | coast | south | jerusalem | judea | west_bank
  access: { en: "INPA National Park", ru: "Нац. парк INPA" },
  desc: { en: "...", ru: "..." },
  highlight: { en: "one-liner", ru: "однострочный крючок" },
  unesco: true,                           // необязательно
  links: [{ label: "Wikipedia (EN)", url: "https://..." }],
  imageFile: "Commons_filename.jpg"       // имя файла на Wikimedia Commons, необязательно
}
```

Доступные значения `periods` и `mainPeriod` карты Израиля перечислены в [региональной шкале](periods.js).

## Сквозная проверка

[Посмотреть Израиль](https://villae-romanae.com/checks/?lang=ru&run=israel) · [Все три атласа](https://villae-romanae.com/checks/?lang=ru&run=all) · [Сценарии, границы и матрица использования движка](docs/decisions/0011-journeys.md)

Для проверки трёх раздельных сборок выполни `npm run test:journeys` после установки зависимостей. Можно ограничиться одним сайтом через `npm run test:journeys -- israel`. На странице демонстрации можно остановиться на любом шаге и скачать JSON с результатами текущего запуска.

## Отдельные статические сайты

Из корня проекта с Node 24 и зависимостями из lockfile можно собрать любой атлас одной командой.

```bash
npm ci --ignore-scripts
npm run build:site -- israel
npm run build:site -- bodrum
npm run build:site -- pontus
```

Каждая команда пишет только в свой каталог внутри `dist/`. В каждом есть собственные `index.html` и `release.json`. [Контракт Strata](ARCHITECTURE.md#strata) · [Сборка выбранного сайта в GitHub Actions](https://github.com/Ungin/villas/actions/workflows/strata.yml)

## Публикация на GitHub Pages

Корень ветки `main` обслуживает [villae-romanae.com](https://villae-romanae.com/). [Порядок выпуска](AGENTS.md#release) · [Разработка и проверки](AGENTS.md#engineering)

Leaflet и jsdom используются для автономных проверок. Сборка отдельных сайтов также использует jsdom. На опубликованном сайте Node не требуется.

[Скрипт](scripts/release.cjs) проставляет одну версию в HTML выбранных страниц и адресах всех локальных скриптов и стилей. Проверка при открытии страницы и при возврате к ней читает небольшой `release.json` в обход кеша браузера. Для общей копии на сервере адрес проверки меняется раз в минуту. При появлении более нового номера загружается та же страница с параметром `vr`. Сохраняются язык, выбранный адрес объекта, района или эпохи. Временные настройки без отражения в адресе могут сброситься. На старых страницах до выпуска 48 проверка появится после их первой свежей загрузки. Номер виден в меню и в разделе «О проекте».

Запуск через `file:` возможен без сетевой проверки.

## Источники

Israel Antiquities Authority (Hadashot Arkheologiyot), Wikipedia (en/he/ru), Israel Nature & Parks Authority, UNESCO World Heritage, BibleWalks, Madain Project, Ramat Hanadiv. Периодизация — стандартная «музейная» шкала IAA. Рейтинги видов — экспертная оценка по принципу «куда бы римлянин поставил триклиний».
