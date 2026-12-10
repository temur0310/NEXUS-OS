# NEXUS OS — Offline Windows Desktop Application (.exe / .msi)

NEXUS OS runs completely offline on **Windows 10 / 11** as a standalone native desktop application built with **Tauri 2** and an **embedded SQLite database** (`rusqlite` bundled directly inside the `.exe`).

End users installing the generated `.exe` or `.msi` do **not** need to install Node.js, Python, Rust, or any external database server.

---

## Option 1: Automatic Cloud Build via GitHub Actions (Recommended — No Local Setup)

You do **not** need to install Rust or Visual Studio on your PC:

1. Push this project to a GitHub repository (`main` or `master` branch).
2. Open the repository's **Actions** tab on GitHub and click **Build NEXUS OS (Windows .exe)** (it starts automatically on push, or click **Run workflow**).
3. Once finished, download **NEXUS-OS-Windows-Installer** from the **Artifacts** section and run `NEXUS OS_1.0.0_x64-setup.exe`.

---

## Option 2: Build Locally on Windows

### Prerequisites (one-time on the build PC)
1. **Node.js 22+**
2. **Rust toolchain** (`rustup` — `x86_64-pc-windows-msvc`)
3. **Visual Studio Build Tools 2022** with the **"Desktop development with C++"** workload

### Build Commands (PowerShell)
```powershell
npm install
npm run win:exe
```

Or build both `.exe` (NSIS) and `.msi` installers:
```powershell
powershell -ExecutionPolicy Bypass -File scripts\build-windows.ps1
```

### Output Files
- **NSIS Installer (`.exe`):** `src-tauri\target\release\bundle\nsis\NEXUS OS_1.0.0_x64-setup.exe`
- **MSI Installer (`.msi`):** `src-tauri\target\release\bundle\msi\NEXUS OS_1.0.0_x64_en-US.msi`

---

## Local Offline Storage (Windows)

All workspace records, settings, uploaded files, and automatic SQLite backups are stored locally on the user's computer:

- **Database:** `%LOCALAPPDATA%\NEXUS OS\nexus_os.db` (SQLite WAL mode)
- **Uploaded files:** `%LOCALAPPDATA%\NEXUS OS\files\`
- **Backups:** `%LOCALAPPDATA%\NEXUS OS\backups\`
