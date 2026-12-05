//! Нативне ядро Study App. Тут живуть Tauri-команди (БД, секрети, згодом — синхронізація,
//! sidecar-и), які фронтенд викликає тільки через `apps/app/src/platform/`.

mod db;
mod secrets;
#[cfg(desktop)]
mod ytdlp;

use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        // Налаштування інтерфейсу (мова, тема) — файл settings.json у app_data_dir.
        .plugin(tauri_plugin_store::Builder::default().build())
        // Відкрити APK нового релізу в браузері (оновлення на Android).
        .plugin(tauri_plugin_opener::init())
        // Запити до TMDB і Wyzie без CORS; хости обмежені в capabilities/default.json.
        .plugin(tauri_plugin_http::init())
        .setup(|app| {
            // Оновлення з GitHub Releases і перезапуск після встановлення — лише ПК.
            #[cfg(desktop)]
            {
                app.handle()
                    .plugin(tauri_plugin_updater::Builder::new().build())?;
                app.handle().plugin(tauri_plugin_process::init())?;
            }
            let dir = app.path().app_data_dir()?;
            std::fs::create_dir_all(&dir)?;
            app.manage(db::Db::open(&dir.join("study.sqlite"))?);
            app.manage(secrets::Secrets::new(dir.join("secrets.json")));
            Ok(())
        })
        .invoke_handler(handlers())
        .run(tauri::generate_context!())
        .expect("error while running Study App");
}

/// Команди для фронтенду (лише через apps/app/src/platform/). yt-dlp — тільки на ПК.
#[cfg(desktop)]
fn handlers() -> impl Fn(tauri::ipc::Invoke<tauri::Wry>) -> bool + Send + Sync + 'static {
    tauri::generate_handler![
        db::db_execute,
        db::db_batch,
        secrets::secret_get,
        secrets::secret_set,
        ytdlp::ytdlp_version,
        ytdlp::ytdlp_install,
        ytdlp::youtube_captions,
        ytdlp::youtube_caption
    ]
}

#[cfg(mobile)]
fn handlers() -> impl Fn(tauri::ipc::Invoke<tauri::Wry>) -> bool + Send + Sync + 'static {
    tauri::generate_handler![
        db::db_execute,
        db::db_batch,
        secrets::secret_get,
        secrets::secret_set
    ]
}
