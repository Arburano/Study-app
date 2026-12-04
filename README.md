# Study App

Персональний навчальний додаток для ПК і Android: вивчення мов через фільми/серіали/аніме/YouTube з клікабельними субтитрами та FSRS, курси з конспектом і прогресивною майндмапою, ШІ-наставник, симулятори електроніки та 3D-атлас тіла. Офлайн-перший, синхронізація через Google Sheets/Drive. Інтерфейс — українською або англійською (вибір у налаштуваннях).

## Запуск

Потрібно: Node 22+, pnpm 10, Rust (stable).

```bash
pnpm install
pnpm dev:web      # у браузері: http://localhost:1420
pnpm tauri dev    # як десктоп-застосунок
```

- **Windows:** WebView2 уже є в Windows 10/11; потрібні Visual Studio Build Tools (C++).
- **Linux:** `sudo apt install libwebkit2gtk-4.1-dev libayatana-appindicator3-dev librsvg2-dev libxdo-dev libssl-dev build-essential`.
- **Android 13:** Android Studio (SDK + NDK), `JAVA_HOME`, `ANDROID_HOME`, `NDK_HOME`; далі `pnpm tauri android init`, `pnpm tauri android dev` (телефон по USB) або `pnpm tauri android build --apk`.

## Документація

- Архітектура: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Дизайн-система та адаптивний UX: [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)
- Екрани: [docs/SCREENS.md](docs/SCREENS.md)
- Роадмап: [docs/ROADMAP.md](docs/ROADMAP.md)
- Для агентів: [AGENTS.md](AGENTS.md)
