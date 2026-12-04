# Бренд: логотип та іконка

| Файл            | Що це                                                                                          |
| --------------- | ---------------------------------------------------------------------------------------------- |
| `logo.svg`      | **Основний знак** — центральний вузол і 5 гілок, як майндмапа. Джерело правди для всіх іконок. |
| `app-icon.png`  | Растр 1024×1024 з `logo.svg` (вхід для `tauri icon`).                                          |
| `alternatives/` | Відкинуті варіанти: асиметрична майндмапа (гірше читається в 32 px) і заповнені вузли.         |

**Сенс кольорів:** вузли повторюють сигнали застосунку — білий (вивчене / щойно додане), жовтий `#FABC4D` (вивчається), синій `#71B0EC` (нове). Фон `#131313` і hairline-контур `#2E2E2E` — з дизайн-системи Lexis Cinema.

## Оновити іконки після зміни `logo.svg`

```bash
# 1) SVG → PNG 1024 (будь-яким способом; напр. Inkscape або браузер)
inkscape design/brand/logo.svg -w 1024 -h 1024 -o design/brand/app-icon.png
# 2) згенерувати всі розміри (Windows, Linux, Android)
cd apps/app && pnpm tauri icon ../../design/brand/app-icon.png -o src-tauri/icons && rm -rf src-tauri/icons/ios
cp ../../design/brand/logo.svg public/favicon.svg
```

## Промпт для генерації лого нейромережею

Для Midjourney / DALL·E / Imagen / Nano Banana. Англійською, бо так моделі розуміють точніше.

```
App icon for a personal learning app, minimalist flat vector logo.
A mind-map symbol: one central circular node (thick ring with a solid dot inside)
connected by short thick straight lines to five smaller ring-shaped nodes arranged
evenly around it like a pentagon. Clean geometric strokes of equal weight,
rounded line caps, generous spacing, readable at 32 px.
Colors: background solid near-black #131313 in a rounded-square app icon shape
(squircle) with a subtle 1px #2E2E2E outline; lines and most nodes warm off-white
#E5E2E1; exactly one node warm amber #FABC4D and one node soft sky blue #71B0EC.
No text, no letters, no gradients, no shadows, no 3D, no glow, no background scene.
Editorial, calm, research-notebook aesthetic. Centered, 1:1, 1024x1024.
```

Варіації (додати в кінець промпту):

- _Більше «навчання»:_ `the central node is subtly shaped like an open book seen from above`.
- _Більше «кіно»:_ `the central node is a small play-button triangle inside the ring`.
- _Органічніше:_ `nodes at slightly different distances, like a hand-drawn knowledge graph, still geometric`.

Отримане зображення: прибрати фон (якщо модель його додала), зберегти як `design/brand/app-icon.png` 1024×1024 і виконати крок 2 вище. Для SVG-версії — векторизувати (напр. Illustrator Image Trace / Inkscape Trace Bitmap) і замінити `logo.svg`.
