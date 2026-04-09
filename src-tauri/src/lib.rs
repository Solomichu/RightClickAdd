mod commands;
mod registry;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .invoke_handler(tauri::generate_handler![
            commands::list_entries,
            commands::add_entry,
            commands::remove_entry,
            commands::set_enabled,
            commands::update_entry,
            commands::set_custom_icon,
            commands::extract_icon,
            commands::build_command,
            commands::get_accent_color,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
