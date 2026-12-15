#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use aes::Aes256;
use base64::{engine::general_purpose::STANDARD as Base64, Engine};
use cbc::{Decryptor, Encryptor};
use cbc::cipher::{BlockDecryptMut, BlockEncryptMut, KeyIvInit, block_padding::Pkcs7};
use rand::RngCore;
use serde_json::Value;
use std::{fs, path::PathBuf, sync::Mutex};
use tauri::{Manager, State};

struct AppData {
    data_directory: PathBuf,
    data_path: PathBuf,
}

fn env_enabled(name: &str) -> bool {
    std::env::var(name)
        .map(|value| {
            matches!(
                value.trim().to_ascii_lowercase().as_str(),
                "true" | "1" | "yes" | "on"
            )
        })
        .unwrap_or(false)
}

fn no_encrypt_data() -> bool {
    std::env::var("NoEncryptData")
        .map(|value| value.eq_ignore_ascii_case("true") || value == "1")
        .unwrap_or(false)
}

fn decrypt_data(hash: &str, encoded: &str) -> Result<Value, String> {
    let mut key = vec![0u8; 32];
    hex::decode_to_slice(hash, &mut key).map_err(|error| error.to_string())?;

    let parts: Vec<&str> = encoded.split(':').collect();
    if parts.len() != 2 {
        return Err("Invalid encrypted data format".to_string());
    }

    let iv = Base64.decode(parts[0]).map_err(|error| error.to_string())?;
    let mut encrypted = Base64.decode(parts[1]).map_err(|error| error.to_string())?;
    let decryptor = Decryptor::<Aes256>::new_from_slices(&key, &iv)
        .map_err(|error| error.to_string())?;
    let decrypted = decryptor
        .decrypt_padded_mut::<Pkcs7>(&mut encrypted)
        .map_err(|error| error.to_string())?;

    serde_json::from_slice(decrypted).map_err(|error| error.to_string())
}

fn encrypt_data(hash: &str, data: &Value) -> Result<String, String> {
    let mut key = vec![0u8; 32];
    hex::decode_to_slice(hash, &mut key).map_err(|error| error.to_string())?;

    let mut iv = [0u8; 16];
    rand::thread_rng().fill_bytes(&mut iv);
    let json = serde_json::to_vec(data).map_err(|error| error.to_string())?;
    let mut buffer = vec![0u8; json.len() + 16];
    buffer[..json.len()].copy_from_slice(&json);

    let encryptor = Encryptor::<Aes256>::new_from_slices(&key, &iv)
        .map_err(|error| error.to_string())?;
    let encrypted = encryptor
        .encrypt_padded_mut::<Pkcs7>(&mut buffer, json.len())
        .map_err(|error| error.to_string())?;

    Ok(format!("{}:{}", Base64.encode(iv), Base64.encode(encrypted)))
}

#[tauri::command]
fn get_user_data(app_data: State<'_, Mutex<AppData>>, hash: String) -> Result<Option<Value>, String> {
    let app_data = app_data.lock().map_err(|error| error.to_string())?;
    if !app_data.data_path.exists() {
        return Ok(None);
    }

    let encoded = fs::read_to_string(&app_data.data_path).map_err(|error| error.to_string())?;
    if no_encrypt_data() {
        return serde_json::from_str(&encoded).map(Some).map_err(|error| error.to_string());
    }

    decrypt_data(&hash, &encoded).map(Some)
}

#[tauri::command]
fn write_user_data(app_data: State<'_, Mutex<AppData>>, data: Value, hash: String) -> Result<(), String> {
    let app_data = app_data.lock().map_err(|error| error.to_string())?;
    fs::create_dir_all(&app_data.data_directory).map_err(|error| error.to_string())?;

    let output = if no_encrypt_data() {
        serde_json::to_string(&data).map_err(|error| error.to_string())?
    } else {
        encrypt_data(&hash, &data)?
    };

    fs::write(&app_data.data_path, output).map_err(|error| error.to_string())
}

#[tauri::command]
fn change_username(app_data: State<'_, Mutex<AppData>>, username: String) -> Result<(), String> {
    let mut app_data = app_data.lock().map_err(|error| error.to_string())?;
    app_data.data_path = app_data
        .data_directory
        .join(format!("userData-{}.json", urlencoding::encode(&username)));
    Ok(())
}

fn main() {
    let _ = dotenvy::from_filename(".env").or_else(|_| dotenvy::from_filename("../.env"));

    let mut context = tauri::generate_context!();
    if env_enabled("ignoreCertificate") {
        for window in &mut context.config_mut().app.windows {
            window.additional_browser_args = Some("--ignore-certificate-errors".to_string());
        }
    }

    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .setup(|app| {
            let data_directory = if std::env::var("localData")
                .map(|value| value.eq_ignore_ascii_case("true") || value == "1")
                .unwrap_or(false)
            {
                std::env::current_dir().unwrap_or_default().join("userData")
            } else {
                app.path().app_data_dir().map_err(|error| error.to_string())?
            };

            fs::create_dir_all(&data_directory).map_err(|error| error.to_string())?;
            app.manage(Mutex::new(AppData {
                data_path: data_directory.join("userData.json"),
                data_directory,
            }));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            get_user_data,
            write_user_data,
            change_username
        ])
        .run(context)
        .expect("error while running the Tauri application");
}
