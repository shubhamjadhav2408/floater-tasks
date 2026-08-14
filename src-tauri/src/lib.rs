use std::io::Write;
use tauri::Manager;

/// Receives base64-encoded audio data from the frontend, writes it to a temp file,
/// then invokes the bundled Swift transcription helper using macOS's SFSpeechRecognizer.
#[tauri::command]
async fn transcribe_audio(audio_base64: String, app: tauri::AppHandle) -> Result<String, String> {
    // Decode the base64 audio data
    use std::process::Command;

    let audio_bytes = {
        // Use base64 stdlib approach for compatibility
        let mut bytes = Vec::new();
        let data = audio_base64.as_bytes();
        let mut buf = [0u8; 4];
        let mut buf_pos = 0usize;
        let table: &[u8] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
        for &c in data {
            if c == b'=' { break; }
            if let Some(pos) = table.iter().position(|&t| t == c) {
                buf[buf_pos] = pos as u8;
                buf_pos += 1;
                if buf_pos == 4 {
                    bytes.push((buf[0] << 2) | (buf[1] >> 4));
                    bytes.push((buf[1] << 4) | (buf[2] >> 2));
                    bytes.push((buf[2] << 6) | buf[3]);
                    buf_pos = 0;
                }
            }
        }
        if buf_pos >= 2 {
            bytes.push((buf[0] << 2) | (buf[1] >> 4));
        }
        if buf_pos >= 3 {
            bytes.push((buf[1] << 4) | (buf[2] >> 2));
        }
        bytes
    };

    // Write audio to a temp file
    let tmp_dir = std::env::temp_dir();
    let audio_path = tmp_dir.join("taskmate_voice.webm");
    {
        let mut f = std::fs::File::create(&audio_path).map_err(|e| e.to_string())?;
        f.write_all(&audio_bytes).map_err(|e| e.to_string())?;
    }

    // Find the bundled swift script (in dev, it's relative to the project)
    // In production it would be bundled in Resources
    let swift_script = app
        .path()
        .resource_dir()
        .map(|d| d.join("transcribe.swift"))
        .ok()
        .filter(|p| p.exists())
        .unwrap_or_else(|| {
            // Fallback for dev: look relative to the binary
            std::path::PathBuf::from(env!("CARGO_MANIFEST_DIR")).join("transcribe.swift")
        });

    // Spawn the swift process with a 25-second timeout
    let mut child = Command::new("swift")
        .arg(&swift_script)
        .arg(&audio_path)
        .stdout(std::process::Stdio::piped())
        .stderr(std::process::Stdio::piped())
        .spawn()
        .map_err(|e| format!("Failed to start swift: {}. Is Xcode Command Line Tools installed? Run: xcode-select --install", e))?;

    // Wait up to 25 seconds
    let start = std::time::Instant::now();
    let timeout = std::time::Duration::from_secs(25);
    let output = loop {
        match child.try_wait() {
            Ok(Some(_)) => break child.wait_with_output().map_err(|e| e.to_string())?,
            Ok(None) => {
                if start.elapsed() > timeout {
                    let _ = child.kill();
                    return Err("Speech recognition timed out after 25s. Make sure you have granted Speech Recognition permission in System Settings → Privacy & Security → Speech Recognition.".to_string());
                }
                std::thread::sleep(std::time::Duration::from_millis(200));
            }
            Err(e) => return Err(e.to_string()),
        }
    };

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("Transcription failed: {}", stderr));
    }

    let transcript = String::from_utf8_lossy(&output.stdout).trim().to_string();
    Ok(transcript)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![transcribe_audio])
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            
            // Register global shortcut in Rust for maximum reliability
            use tauri_plugin_global_shortcut::{Code, Modifiers, ShortcutState};
            app.handle().plugin(
                tauri_plugin_global_shortcut::Builder::new()
                    .with_shortcuts(["super+shift+space"])?
                    .with_handler(|app, shortcut, event| {
                        if event.state == ShortcutState::Pressed {
                            if shortcut.matches(Modifiers::SUPER | Modifiers::SHIFT, Code::Space) {
                                if let Some(window) = app.get_webview_window("main") {
                                    let is_visible = window.is_visible().unwrap_or(false);
                                    let is_focused = window.is_focused().unwrap_or(false);
                                    
                                    if is_visible && is_focused {
                                        let _ = window.hide();
                                    } else {
                                        let _ = window.show();
                                        let _ = window.set_focus();
                                        let _ = window.set_always_on_top(true);
                                    }
                                }
                            }
                        }
                    })
                    .build(),
            )?;

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
