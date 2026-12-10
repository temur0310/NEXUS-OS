use rusqlite::{params, Connection};
use serde::{Deserialize, Serialize};
use serde_json::{Map, Value};
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::time::{SystemTime, UNIX_EPOCH};

const ALLOWED_COLLECTIONS: &[&str] = &[
    "tasks",
    "projects",
    "goals",
    "calendarEvents",
    "notes",
    "knowledge",
    "habits",
    "bookmarks",
    "income",
    "expenses",
    "budgetLimits",
    "distributionRules",
    "distributionHistory",
    "savingsGoals",
    "opportunities",
    "skills",
    "businessIdeas",
    "notifications",
    "files",
];

const ALLOWED_CATEGORIES: &[&str] = &["Documents", "Finance", "Design", "Code", "Media"];
const MAX_LOCAL_FILE_BYTES: usize = 25 * 1024 * 1024;

#[derive(Serialize)]
pub struct LocalDbInfo {
    pub data_dir: String,
    pub db_path: String,
    pub files_dir: String,
    pub backups_dir: String,
    pub record_count: i64,
    pub db_size_bytes: u64,
}

#[derive(Serialize)]
pub struct BackupItem {
    pub filename: String,
    pub size_bytes: u64,
    pub created_unix: u64,
}

#[derive(Deserialize)]
pub struct WorkspaceSaveInput {
    pub collections: Map<String, Value>,
    pub settings: Option<Value>,
}

#[derive(Serialize)]
pub struct WorkspaceLoadOutput {
    pub collections: Map<String, Value>,
    pub settings: Option<Value>,
    pub record_count: usize,
}

#[derive(Serialize)]
pub struct SavedLocalFile {
    pub id: String,
    pub name: String,
    pub folder: String,
    pub category: String,
    pub size_bytes: usize,
    pub mime_type: String,
    pub uploaded_at: String,
}

pub struct LocalDbState {
    data_dir: PathBuf,
    db_path: PathBuf,
    files_dir: PathBuf,
    backups_dir: PathBuf,
    conn: Mutex<Connection>,
}

impl LocalDbState {
    pub fn init() -> Result<Self, String> {
        let data_dir = resolve_windows_data_dir();
        let db_path = data_dir.join("nexus_os.db");
        let files_dir = data_dir.join("files");
        let backups_dir = data_dir.join("backups");

        fs::create_dir_all(&data_dir).map_err(|e| format!("Failed to create data dir: {}", e))?;
        fs::create_dir_all(&files_dir).map_err(|e| format!("Failed to create files dir: {}", e))?;
        fs::create_dir_all(&backups_dir)
            .map_err(|e| format!("Failed to create backups dir: {}", e))?;

        let conn = open_and_migrate(&db_path)?;

        Ok(Self {
            data_dir,
            db_path,
            files_dir,
            backups_dir,
            conn: Mutex::new(conn),
        })
    }

    pub fn info(&self) -> Result<LocalDbInfo, String> {
        let conn = self.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
        let record_count: i64 = conn
            .query_row("SELECT COUNT(*) FROM workspace_records", [], |r| r.get(0))
            .unwrap_or(0);
        let db_size_bytes = fs::metadata(&self.db_path).map(|m| m.len()).unwrap_or(0);

        Ok(LocalDbInfo {
            data_dir: self.data_dir.to_string_lossy().to_string(),
            db_path: self.db_path.to_string_lossy().to_string(),
            files_dir: self.files_dir.to_string_lossy().to_string(),
            backups_dir: self.backups_dir.to_string_lossy().to_string(),
            record_count,
            db_size_bytes,
        })
    }

    pub fn load_workspace(&self) -> Result<WorkspaceLoadOutput, String> {
        let conn = self.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
        let mut collections: Map<String, Value> = Map::new();
        for col in ALLOWED_COLLECTIONS {
            collections.insert((*col).to_string(), Value::Array(Vec::new()));
        }

        let mut stmt = conn
            .prepare("SELECT collection, payload_json FROM workspace_records ORDER BY sort_order ASC")
            .map_err(|e| e.to_string())?;

        let rows = stmt
            .query_map([], |row| {
                Ok((row.get::<_, String>(0)?, row.get::<_, String>(1)?))
            })
            .map_err(|e| e.to_string())?;

        let mut record_count = 0usize;
        for row_res in rows {
            if let Ok((col, payload)) = row_res {
                if let (Some(Value::Array(arr)), Ok(parsed)) = (
                    collections.get_mut(&col),
                    serde_json::from_str::<Value>(&payload),
                ) {
                    arr.push(parsed);
                    record_count += 1;
                }
            }
        }

        let settings = conn
            .query_row(
                "SELECT value_json FROM app_meta WHERE key = 'user_settings'",
                [],
                |row| row.get::<_, String>(0),
            )
            .ok()
            .and_then(|s| serde_json::from_str::<Value>(&s).ok());

        Ok(WorkspaceLoadOutput {
            collections,
            settings,
            record_count,
        })
    }

    pub fn save_workspace(&self, input: WorkspaceSaveInput) -> Result<usize, String> {
        let mut conn = self.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
        let tx = conn.transaction().map_err(|e| e.to_string())?;
        let now = unix_now().to_string();
        let mut saved = 0usize;

        for (col_name, val) in input.collections {
            if !ALLOWED_COLLECTIONS.contains(&col_name.as_str()) {
                continue;
            }
            let Some(items) = val.as_array() else {
                continue;
            };

            tx.execute(
                "DELETE FROM workspace_records WHERE collection = ?1",
                params![col_name],
            )
            .map_err(|e| e.to_string())?;

            for (idx, item) in items.iter().enumerate() {
                let item_id = item
                    .get("id")
                    .or_else(|| item.get("category"))
                    .and_then(|v| v.as_str())
                    .map(|s| s.to_string())
                    .unwrap_or_else(|| format!("{}_{}", col_name, idx));
                let payload_json = serde_json::to_string(item).map_err(|e| e.to_string())?;

                tx.execute(
                    "INSERT OR REPLACE INTO workspace_records (collection, item_id, sort_order, payload_json, updated_at) VALUES (?1, ?2, ?3, ?4, ?5)",
                    params![col_name, item_id, idx as i64, payload_json, now],
                )
                .map_err(|e| e.to_string())?;
                saved += 1;
            }
        }

        if let Some(settings_val) = input.settings {
            let settings_json = serde_json::to_string(&settings_val).map_err(|e| e.to_string())?;
            tx.execute(
                "INSERT OR REPLACE INTO app_meta (key, value_json, updated_at) VALUES ('user_settings', ?1, ?2)",
                params![settings_json, now],
            )
            .map_err(|e| e.to_string())?;
        }

        tx.commit().map_err(|e| e.to_string())?;
        Ok(saved)
    }

    pub fn create_backup(&self, prefix: &str) -> Result<BackupItem, String> {
        let conn = self.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
        let stamp = unix_now();
        let filename = format!("{}_{}.db", sanitize_token(prefix), stamp);
        let target_path = self.backups_dir.join(&filename);
        let target_str = target_path.to_string_lossy().to_string();

        conn.execute("VACUUM INTO ?1", params![target_str])
            .map_err(|e| format!("SQLite backup failed: {}", e))?;

        let size_bytes = fs::metadata(&target_path).map(|m| m.len()).unwrap_or(0);
        Ok(BackupItem {
            filename,
            size_bytes,
            created_unix: stamp,
        })
    }

    pub fn list_backups(&self) -> Result<Vec<BackupItem>, String> {
        let mut items = Vec::new();
        let entries = fs::read_dir(&self.backups_dir).map_err(|e| e.to_string())?;
        for entry in entries.flatten() {
            let path = entry.path();
            if path.extension().and_then(|e| e.to_str()) != Some("db") {
                continue;
            }
            if let (Some(name), Ok(meta)) = (path.file_name().and_then(|n| n.to_str()), entry.metadata())
            {
                let created_unix = meta
                    .modified()
                    .ok()
                    .and_then(|t| t.duration_since(UNIX_EPOCH).ok())
                    .map(|d| d.as_secs())
                    .unwrap_or(0);
                items.push(BackupItem {
                    filename: name.to_string(),
                    size_bytes: meta.len(),
                    created_unix,
                });
            }
        }
        items.sort_by(|a, b| b.created_unix.cmp(&a.created_unix));
        Ok(items)
    }

    pub fn restore_backup(&self, filename: &str) -> Result<String, String> {
        if !is_safe_backup_filename(filename) {
            return Err("Invalid backup filename.".to_string());
        }
        let backup_path = self.backups_dir.join(filename);
        let canon_dir = fs::canonicalize(&self.backups_dir).map_err(|e| e.to_string())?;
        let canon_backup = fs::canonicalize(&backup_path)
            .map_err(|_| "Backup file not found.".to_string())?;
        if !canon_backup.starts_with(&canon_dir) || !canon_backup.is_file() {
            return Err("Backup path is outside backups directory.".to_string());
        }

        // Verify SQLite integrity before modifying live DB
        {
            let check_conn = Connection::open(&canon_backup).map_err(|e| e.to_string())?;
            let status: String = check_conn
                .query_row("PRAGMA integrity_check;", [], |r| r.get(0))
                .map_err(|e| e.to_string())?;
            if status != "ok" {
                return Err("Backup failed SQLite integrity check.".to_string());
            }
        }

        // Save safety snapshot first, then replace DB cleanly
        let mut conn_guard = self.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
        let safety_name = format!("pre_restore_safety_{}.db", unix_now());
        let safety_path = self.backups_dir.join(&safety_name);
        let _ = conn_guard.execute(
            "VACUUM INTO ?1",
            params![safety_path.to_string_lossy().to_string()],
        );

        // Temporarily swap connection to in-memory so SQLite closes file handles before copy
        let mem_conn = Connection::open_in_memory().map_err(|e| e.to_string())?;
        let old_conn = std::mem::replace(&mut *conn_guard, mem_conn);
        drop(old_conn);

        let _ = fs::remove_file(self.db_path.with_extension("db-wal"));
        let _ = fs::remove_file(self.db_path.with_extension("db-shm"));
        fs::copy(&canon_backup, &self.db_path)
            .map_err(|e| format!("Failed to restore backup file: {}", e))?;

        let reopened = open_and_migrate(&self.db_path)?;
        *conn_guard = reopened;

        Ok(safety_name)
    }

    pub fn save_local_file(
        &self,
        name: &str,
        folder: &str,
        category: &str,
        mime_type: &str,
        bytes: Vec<u8>,
    ) -> Result<SavedLocalFile, String> {
        if bytes.len() > MAX_LOCAL_FILE_BYTES {
            return Err("File exceeds 25 MB local storage limit.".to_string());
        }

        let safe_cat = if ALLOWED_CATEGORIES.contains(&category) {
            category
        } else {
            "Documents"
        };
        let safe_name = sanitize_filename(name);
        let id = format!("f_{}", unix_now_nanos());
        let rel_path = format!("{}/{}_{}", safe_cat.to_lowercase(), id, safe_name);

        let target = self.files_dir.join(&rel_path);
        if let Some(parent) = target.parent() {
            fs::create_dir_all(parent).map_err(|e| e.to_string())?;
        }
        fs::write(&target, &bytes).map_err(|e| format!("Failed to save file locally: {}", e))?;

        let uploaded_at = unix_now().to_string();
        let conn = self.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
        conn.execute(
            "INSERT OR REPLACE INTO local_files (id, name, folder, category, size_bytes, mime_type, rel_path, uploaded_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)",
            params![
                id,
                safe_name,
                folder.trim(),
                safe_cat,
                bytes.len() as i64,
                mime_type,
                rel_path,
                uploaded_at
            ],
        )
        .map_err(|e| e.to_string())?;

        Ok(SavedLocalFile {
            id,
            name: safe_name,
            folder: folder.trim().to_string(),
            category: safe_cat.to_string(),
            size_bytes: bytes.len(),
            mime_type: mime_type.to_string(),
            uploaded_at,
        })
    }

    pub fn read_local_file(&self, file_id: &str) -> Result<(String, String, Vec<u8>), String> {
        let conn = self.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
        let (name, mime_type, rel_path): (String, String, String) = conn
            .query_row(
                "SELECT name, mime_type, rel_path FROM local_files WHERE id = ?1",
                params![file_id],
                |r| Ok((r.get(0)?, r.get(1)?, r.get(2)?)),
            )
            .map_err(|_| "File record not found in local database.".to_string())?;

        let canon_root = fs::canonicalize(&self.files_dir).map_err(|e| e.to_string())?;
        let target = self.files_dir.join(&rel_path);
        let canon_file = fs::canonicalize(&target)
            .map_err(|_| "Local file is missing from %LOCALAPPDATA%\\NEXUS OS\\files\\.".to_string())?;
        if !canon_file.starts_with(&canon_root) || !canon_file.is_file() {
            return Err("File path outside local storage directory.".to_string());
        }

        let bytes = fs::read(&canon_file).map_err(|e| e.to_string())?;
        Ok((name, mime_type, bytes))
    }

    pub fn delete_local_file(&self, file_id: &str) -> Result<(), String> {
        let conn = self.conn.lock().map_err(|_| "Database lock poisoned".to_string())?;
        let rel_path: Option<String> = conn
            .query_row(
                "SELECT rel_path FROM local_files WHERE id = ?1",
                params![file_id],
                |r| r.get(0),
            )
            .ok();

        if let Some(rel) = rel_path {
            if let (Ok(canon_root), Ok(canon_file)) = (
                fs::canonicalize(&self.files_dir),
                fs::canonicalize(self.files_dir.join(rel)),
            ) {
                if canon_file.starts_with(&canon_root) && canon_file.is_file() {
                    let _ = fs::remove_file(canon_file);
                }
            }
        }

        conn.execute("DELETE FROM local_files WHERE id = ?1", params![file_id])
            .map_err(|e| e.to_string())?;
        Ok(())
    }
}

fn open_and_migrate(db_path: &Path) -> Result<Connection, String> {
    let conn = Connection::open(db_path).map_err(|e| format!("Failed to open SQLite: {}", e))?;
    conn.execute_batch(
        "
        PRAGMA journal_mode = WAL;
        PRAGMA synchronous = NORMAL;
        PRAGMA foreign_keys = ON;
        PRAGMA busy_timeout = 5000;

        CREATE TABLE IF NOT EXISTS workspace_records (
            collection TEXT NOT NULL,
            item_id TEXT NOT NULL,
            sort_order INTEGER NOT NULL DEFAULT 0,
            payload_json TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            PRIMARY KEY (collection, item_id)
        );

        CREATE INDEX IF NOT EXISTS idx_workspace_collection
            ON workspace_records (collection, sort_order);

        CREATE TABLE IF NOT EXISTS app_meta (
            key TEXT PRIMARY KEY,
            value_json TEXT NOT NULL,
            updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS local_files (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            folder TEXT NOT NULL,
            category TEXT NOT NULL,
            size_bytes INTEGER NOT NULL,
            mime_type TEXT NOT NULL,
            rel_path TEXT NOT NULL,
            uploaded_at TEXT NOT NULL
        );
        ",
    )
    .map_err(|e| format!("SQLite migration failed: {}", e))?;

    Ok(conn)
}

fn resolve_windows_data_dir() -> PathBuf {
    if let Ok(local_app_data) = std::env::var("LOCALAPPDATA") {
        let trimmed = local_app_data.trim();
        if !trimmed.is_empty() {
            return PathBuf::from(trimmed).join("NEXUS OS");
        }
    }
    if let Ok(app_data) = std::env::var("APPDATA") {
        let trimmed = app_data.trim();
        if !trimmed.is_empty() {
            return PathBuf::from(trimmed).join("NEXUS OS");
        }
    }
    if let Ok(user_profile) = std::env::var("USERPROFILE") {
        let trimmed = user_profile.trim();
        if !trimmed.is_empty() {
            return PathBuf::from(trimmed)
                .join("AppData")
                .join("Local")
                .join("NEXUS OS");
        }
    }
    PathBuf::from(".nexus-os")
}

fn unix_now() -> u64 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_secs())
        .unwrap_or(0)
}

fn unix_now_nanos() -> u128 {
    SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .map(|d| d.as_nanos())
        .unwrap_or(0)
}

fn sanitize_token(input: &str) -> String {
    let cleaned: String = input
        .chars()
        .map(|c| if c.is_ascii_alphanumeric() || c == '_' || c == '-' { c } else { '_' })
        .collect();
    if cleaned.is_empty() {
        "nexus_backup".to_string()
    } else {
        cleaned
    }
}

fn sanitize_filename(raw: &str) -> String {
    let base = Path::new(raw)
        .file_name()
        .and_then(|n| n.to_str())
        .unwrap_or("file.bin");
    let cleaned: String = base
        .chars()
        .map(|c| {
            if c.is_ascii_alphanumeric() || c == '.' || c == '_' || c == '-' {
                c
            } else {
                '_'
            }
        })
        .collect();
    let trimmed = cleaned.trim_matches(|c| c == '.' || c == '_');
    if trimmed.is_empty() {
        "file.bin".to_string()
    } else {
        trimmed.chars().take(160).collect()
    }
}

fn is_safe_backup_filename(name: &str) -> bool {
    !name.is_empty()
        && name.ends_with(".db")
        && !name.contains("..")
        && !name.contains('/')
        && !name.contains('\\')
        && name
            .chars()
            .all(|c| c.is_ascii_alphanumeric() || c == '.' || c == '_' || c == '-')
}
