use crate::registry;

#[tauri::command]
pub fn list_entries() -> Result<Vec<registry::RegistryEntry>, String> {
    registry::list_entries()
}

#[tauri::command]
pub fn add_entry(
    name: String,
    display_name: String,
    icon: String,
    command: String,
    source: String,
) -> Result<(), String> {
    registry::add_entry(&name, &display_name, &icon, &command, &source)
}

#[tauri::command]
pub fn remove_entry(name: String, source: String) -> Result<(), String> {
    registry::remove_entry(&name, &source)
}

#[tauri::command]
pub fn set_enabled(name: String, source: String, enabled: bool) -> Result<(), String> {
    registry::set_enabled(&name, &source, enabled)
}

#[tauri::command]
pub fn update_entry(
    name: String,
    source: String,
    display_name: Option<String>,
    icon: Option<String>,
    command: Option<String>,
) -> Result<(), String> {
    registry::update_entry(
        &name,
        &source,
        display_name.as_deref(),
        icon.as_deref(),
        command.as_deref(),
    )
}

#[tauri::command]
pub fn set_custom_icon(name: String, source: String, icon_path: String) -> Result<(), String> {
    registry::set_custom_icon(&name, &source, &icon_path)
}

#[tauri::command]
pub fn extract_icon(icon_source: String) -> Result<String, String> {
    registry::extract_icon(&icon_source)
}

#[tauri::command]
pub fn build_command(entry_type: String, exec_path: String, cli_command: String) -> String {
    registry::build_command(&entry_type, &exec_path, &cli_command)
}

#[tauri::command]
pub fn get_accent_color() -> Result<String, String> {
    registry::get_accent_color()
}
