mod db;

use db::{BackupItem, LocalDbInfo, LocalDbState, SavedLocalFile, WorkspaceLoadOutput, WorkspaceSaveInput};
use tauri::{
    menu::{Menu, MenuItem},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
    Manager, State,
};

#[tauri::command]
fn db_info(state: State<'_, LocalDbState>) -> Result<LocalDbInfo, String> {
    state.info()
}

#[tauri::command]
fn db_load_workspace(state: State<'_, LocalDbState>) -> Result<WorkspaceLoadOutput, String> {
    state.load_workspace()
}

#[tauri::command]
fn db_save_workspace(state: State<'_, LocalDbState>, input: WorkspaceSaveInput) -> Result<usize, String> {
    state.save_workspace(input)
}

#[tauri::command]
fn db_create_backup(state: State<'_, LocalDbState>) -> Result<BackupItem, String> {
    state.create_backup("nexus_os_backup")
}

#[tauri::command]
fn db_list_backups(state: State<'_, LocalDbState>) -> Result<Vec<BackupItem>, String> {
    state.list_backups()
}

#[tauri::command]
fn db_restore_backup(state: State<'_, LocalDbState>, filename: String) -> Result<String, String> {
    state.restore_backup(&filename)
}

#[tauri::command]
fn file_save_local(
    state: State<'_, LocalDbState>,
    name: String,
    folder: String,
    category: String,
    mime_type: String,
    bytes: Vec<u8>,
) -> Result<SavedLocalFile, String> {
    state.save_local_file(&name, &folder, &category, &mime_type, bytes)
}

#[tauri::command]
fn file_read_local(state: State<'_, LocalDbState>, file_id: String) -> Result<(String, String, Vec<u8>), String> {
    state.read_local_file(&file_id)
}

#[tauri::command]
fn file_delete_local(state: State<'_, LocalDbState>, file_id: String) -> Result<(), String> {
    state.delete_local_file(&file_id)
}

pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .invoke_handler(tauri::generate_handler![
            db_info,
            db_load_workspace,
            db_save_workspace,
            db_create_backup,
            db_list_backups,
            db_restore_backup,
            file_save_local,
            file_read_local,
            file_delete_local,
        ])
        .setup(|app| {
            let db_state = LocalDbState::init()
                .expect("Failed to initialize local NEXUS OS SQLite database");
            app.manage(db_state);

            let show_item = MenuItem::with_id(app, "show", "Show NEXUS OS", true, None::<&str>)?;
            let hide_item = MenuItem::with_id(app, "hide", "Hide to Tray", true, None::<&str>)?;
            let quit_item = MenuItem::with_id(app, "quit", "Quit NEXUS OS", true, None::<&str>)?;
            let tray_menu = Menu::with_items(app, &[&show_item, &hide_item, &quit_item])?;

            let mut tray_builder = TrayIconBuilder::with_id("nexus-os-tray")
                .menu(&tray_menu)
                .tooltip("NEXUS OS")
                .on_menu_event(|app, event| match event.id().as_ref() {
                    "show" => {
                        if let Some(window) = app.get_webview_window("main") {
                            let _ = window.show();
                            let _ = window.unminimize();
                            let _ = window.set_focus();
                        }
                    }
                    "hide" => {
                        if let Some(window) = app.get_webview_window("main") {
                            let _ = window.hide();
                        }
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        let app = tray.app_handle();
                        if let Some(window) = app.get_webview_window("main") {
                            if window.is_visible().unwrap_or(false) {
                                let _ = window.hide();
                            } else {
                                let _ = window.show();
                                let _ = window.unminimize();
                                let _ = window.set_focus();
                            }
                        }
                    }
                });

            if let Some(icon) = app.default_window_icon().cloned() {
                tray_builder = tray_builder.icon(icon);
            }

            let _tray = tray_builder.build(app)?;
            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running NEXUS OS");
}
