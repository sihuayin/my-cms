#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use tauri::Manager;

fn main() {
    admin_client::run();
}

mod admin_client {
    use tauri::Manager;

    pub fn run() {
        tauri::Builder::default()
            .plugin(tauri_plugin_shell::init())
            .setup(|app| {
                #[cfg(debug_assertions)]
                {
                    let window = app.get_webview_window("main").unwrap();
                    window.open_devtools();
                }
                Ok(())
            })
            .run(tauri::generate_context!())
            .expect("error while running tauri application");
    }
}
