//! yt-dlp на ПК: субтитри YouTube (ручні й автоматичні).
//!
//! Бінарник не входить в інсталятор: за першої потреби користувач натискає «Завантажити»,
//! і файл з останнього релізу yt-dlp (github.com/yt-dlp/yt-dlp, Unlicense) кладеться в
//! `<app_data_dir>/tools/` після перевірки SHA-256 зі `SHA2-256SUMS` того ж релізу.
//! Повторне завантаження = оновлення (YouTube часто змінюється, yt-dlp — теж).
//!
//! Аргументи до процесу — лише перевірені значення (id відео, код мови), без оболонки.

use serde::Serialize;
use sha2::{Digest, Sha256};
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

const RELEASE: &str = "https://github.com/yt-dlp/yt-dlp/releases/latest/download";
#[cfg(windows)]
const ASSET: &str = "yt-dlp.exe";
#[cfg(target_os = "linux")]
const ASSET: &str = "yt-dlp_linux";
#[cfg(target_os = "macos")]
const ASSET: &str = "yt-dlp_macos";
#[cfg(windows)]
const BIN: &str = "yt-dlp.exe";
#[cfg(not(windows))]
const BIN: &str = "yt-dlp";

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct CaptionTrack {
    lang: String,
    name: String,
    /// Автоматичні (розпізнавання мовлення YouTube), а не завантажені автором.
    auto: bool,
}

fn err(e: impl std::fmt::Display) -> String {
    e.to_string()
}

fn tool_path(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(app
        .path()
        .app_data_dir()
        .map_err(err)?
        .join("tools")
        .join(BIN))
}

fn valid_id(id: &str) -> bool {
    id.len() == 11
        && id
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')
}

fn valid_lang(lang: &str) -> bool {
    !lang.is_empty()
        && lang.len() <= 40
        && lang
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '-' || c == '_')
}

async fn run(path: PathBuf, args: Vec<String>) -> Result<Vec<u8>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let mut cmd = std::process::Command::new(path);
        cmd.args(args);
        #[cfg(windows)]
        {
            // Без чорного вікна консолі поверх застосунку.
            use std::os::windows::process::CommandExt;
            cmd.creation_flags(0x0800_0000);
        }
        let out = cmd.output().map_err(err)?;
        if out.status.success() {
            Ok(out.stdout)
        } else {
            let stderr = String::from_utf8_lossy(&out.stderr);
            Err(stderr
                .lines()
                .rev()
                .find(|l| !l.trim().is_empty())
                .unwrap_or("yt-dlp failed")
                .to_string())
        }
    })
    .await
    .map_err(err)?
}

/// Версія встановленого yt-dlp; None — ще не завантажено.
#[tauri::command]
pub async fn ytdlp_version(app: AppHandle) -> Result<Option<String>, String> {
    let path = tool_path(&app)?;
    if !path.exists() {
        return Ok(None);
    }
    let out = run(path, vec!["--version".into()]).await?;
    Ok(Some(String::from_utf8_lossy(&out).trim().to_string()))
}

/// Завантажити (або оновити) yt-dlp з перевіркою контрольної суми.
#[tauri::command]
pub async fn ytdlp_install(app: AppHandle) -> Result<String, String> {
    // Той самий провайдер, що ставить плагін updater (reqwest зібрано без власного).
    #[allow(deprecated)]
    let _ = rustls::crypto::ring::default_provider().install_default();
    let client = reqwest::Client::builder()
        .user_agent("study-app")
        .build()
        .map_err(err)?;
    let get = |url: String| {
        let client = client.clone();
        async move {
            client
                .get(url)
                .send()
                .await
                .and_then(|r| r.error_for_status())
                .map_err(err)
        }
    };
    let sums = get(format!("{RELEASE}/SHA2-256SUMS"))
        .await?
        .text()
        .await
        .map_err(err)?;
    let expected = sums
        .lines()
        .find_map(|line| {
            let mut parts = line.split_whitespace();
            let hash = parts.next()?;
            (parts.next()? == ASSET).then(|| hash.to_ascii_lowercase())
        })
        .ok_or("checksum not found")?;
    let bytes = get(format!("{RELEASE}/{ASSET}"))
        .await?
        .bytes()
        .await
        .map_err(err)?;
    let actual: String = Sha256::digest(&bytes)
        .iter()
        .map(|b| format!("{b:02x}"))
        .collect();
    if actual != expected {
        return Err("checksum mismatch".into());
    }

    let path = tool_path(&app)?;
    let dir = path.parent().ok_or("no tools dir")?;
    std::fs::create_dir_all(dir).map_err(err)?;
    let tmp = path.with_extension("download");
    std::fs::write(&tmp, &bytes).map_err(err)?;
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        std::fs::set_permissions(&tmp, std::fs::Permissions::from_mode(0o755)).map_err(err)?;
    }
    std::fs::rename(&tmp, &path).map_err(err)?;
    ytdlp_version(app)
        .await?
        .ok_or_else(|| "yt-dlp did not start".into())
}

/// Доріжки субтитрів відео: усі ручні + автоматичні мовою оригіналу (без машинних перекладів).
#[tauri::command]
pub async fn youtube_captions(app: AppHandle, id: String) -> Result<Vec<CaptionTrack>, String> {
    if !valid_id(&id) {
        return Err("invalid video id".into());
    }
    let out = run(
        tool_path(&app)?,
        vec![
            "-J".into(),
            "--skip-download".into(),
            "--no-playlist".into(),
            "--no-warnings".into(),
            "--".into(),
            format!("https://www.youtube.com/watch?v={id}"),
        ],
    )
    .await?;
    let info: serde_json::Value = serde_json::from_slice(&out).map_err(err)?;
    let original = info["language"].as_str().unwrap_or_default();

    let mut tracks = Vec::new();
    for (key, auto) in [("subtitles", false), ("automatic_captions", true)] {
        let Some(map) = info[key].as_object() else {
            continue;
        };
        for (lang, formats) in map {
            let keep = if auto {
                lang.ends_with("-orig") || lang == original
            } else {
                lang != "live_chat"
            };
            if !keep || !valid_lang(lang) {
                continue;
            }
            let name = formats
                .as_array()
                .and_then(|f| f.iter().find_map(|x| x["name"].as_str()))
                .unwrap_or(lang)
                .to_string();
            tracks.push(CaptionTrack {
                lang: lang.clone(),
                name,
                auto,
            });
        }
    }
    Ok(tracks)
}

/// Текст доріжки у форматі json3 (розбирає `parseYouTubeJson3` у packages/core).
#[tauri::command]
pub async fn youtube_caption(
    app: AppHandle,
    id: String,
    lang: String,
    auto: bool,
) -> Result<String, String> {
    if !valid_id(&id) || !valid_lang(&lang) {
        return Err("invalid arguments".into());
    }
    let dir = app
        .path()
        .app_cache_dir()
        .map_err(err)?
        .join("captions")
        .join(format!(
            "{id}-{lang}-{}",
            if auto { "auto" } else { "manual" }
        ));
    let _ = std::fs::remove_dir_all(&dir);
    std::fs::create_dir_all(&dir).map_err(err)?;
    run(
        tool_path(&app)?,
        vec![
            "--skip-download".into(),
            "--no-playlist".into(),
            "--no-warnings".into(),
            if auto {
                "--write-auto-subs".into()
            } else {
                "--write-subs".into()
            },
            "--sub-langs".into(),
            lang,
            "--sub-format".into(),
            "json3".into(),
            "-P".into(),
            dir.to_string_lossy().into_owned(),
            "-o".into(),
            "captions.%(ext)s".into(),
            "--".into(),
            format!("https://www.youtube.com/watch?v={id}"),
        ],
    )
    .await?;
    let file = std::fs::read_dir(&dir)
        .map_err(err)?
        .filter_map(Result::ok)
        .map(|e| e.path())
        .find(|p| p.extension().is_some_and(|x| x == "json3"))
        .ok_or("no captions downloaded")?;
    let text = std::fs::read_to_string(&file).map_err(err)?;
    let _ = std::fs::remove_dir_all(&dir);
    Ok(text)
}
