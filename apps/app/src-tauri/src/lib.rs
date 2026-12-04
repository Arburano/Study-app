//! Нативне ядро Study App. Тут живуть Tauri-команди (БД, синхронізація, sidecar-и),
//! які фронтенд викликає тільки через `apps/app/src/platform/`.

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // Налаштування інтерфейсу (мова, тема) — файл settings.json у app_data_dir.
        .plugin(tauri_plugin_store::Builder::default().build())
        .run(tauri::generate_context!())
        .expect("error while running Study App");
}
