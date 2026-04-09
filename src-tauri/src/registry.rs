use base64::Engine;
use serde::{Deserialize, Serialize};
use std::process::Command;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RegistryEntry {
    pub id: String,
    pub display_name: String,
    pub icon: Option<String>,
    pub custom_icon: Option<String>,
    pub command: String,
    #[serde(rename = "type")]
    pub entry_type: String,
    pub enabled: bool,
    pub category: String,
    pub managed: bool,
    pub source: String,
}

fn run_ps(script: &str) -> Result<String, String> {
    let output = Command::new("powershell")
        .args(["-NoProfile", "-NonInteractive", "-Command", script])
        .output()
        .map_err(|e| format!("Failed to run PowerShell: {}", e))?;

    if !output.status.success() {
        let stderr = String::from_utf8_lossy(&output.stderr);
        return Err(format!("PowerShell error: {}", stderr));
    }

    Ok(String::from_utf8_lossy(&output.stdout).to_string())
}

fn classify_entry(command: &str, managed: bool) -> (String, String) {
    if managed {
        let entry_type = if command.contains("powershell.exe") && command.contains("-Command") {
            "cli"
        } else {
            "gui"
        };
        return ("app".to_string(), entry_type.to_string());
    }

    let cmd_lower = command.to_lowercase();

    let is_app = cmd_lower.contains("program files")
        || cmd_lower.contains("appdata")
        || cmd_lower.contains("\\users\\")
        || cmd_lower.ends_with(".exe \"%v\"")
        || cmd_lower.ends_with(".exe \"%1\"");

    let category = if is_app { "app" } else { "system" };

    let entry_type = if cmd_lower.contains("powershell.exe") && cmd_lower.contains("-command") {
        "cli"
    } else {
        "gui"
    };

    (category.to_string(), entry_type.to_string())
}

pub fn list_entries() -> Result<Vec<RegistryEntry>, String> {
    let script = r#"
        New-PSDrive -Name HKCR -PSProvider Registry -Root HKEY_CLASSES_ROOT -ErrorAction SilentlyContinue | Out-Null

        $results = @()
        $paths = @(
            @{ Hive = "HKCR"; Path = "HKCR:\Directory\shell" },
            @{ Hive = "HKCU"; Path = "HKCU:\Software\Classes\Directory\shell" }
        )

        foreach ($p in $paths) {
            if (!(Test-Path $p.Path)) { continue }
            Get-ChildItem $p.Path -ErrorAction SilentlyContinue | ForEach-Object {
                $props = Get-ItemProperty $_.PSPath -ErrorAction SilentlyContinue
                $name = $_.PSChildName

                $hasCommand = Test-Path "$($_.PSPath)\command"
                $hasDisabled = Test-Path "$($_.PSPath)\command_disabled"

                if (-not $hasCommand -and -not $hasDisabled) { return }

                $command = ""
                if ($hasCommand) {
                    $command = (Get-ItemProperty "$($_.PSPath)\command" -ErrorAction SilentlyContinue).'(default)'
                } elseif ($hasDisabled) {
                    $command = (Get-ItemProperty "$($_.PSPath)\command_disabled" -ErrorAction SilentlyContinue).'(default)'
                }

                $managed = $false
                try {
                    $mgr = (Get-ItemProperty $_.PSPath -Name "ManagedBy" -ErrorAction SilentlyContinue).ManagedBy
                    if ($mgr -eq "ContextMenuManager") { $managed = $true }
                } catch {}

                $icon = $null
                try { $icon = (Get-ItemProperty $_.PSPath -Name "Icon" -ErrorAction SilentlyContinue).Icon } catch {}

                $customIcon = $null
                try { $customIcon = (Get-ItemProperty $_.PSPath -Name "CustomIcon" -ErrorAction SilentlyContinue).CustomIcon } catch {}

                $displayName = $props.'(default)'
                if (-not $displayName) { $displayName = $name }

                $results += [PSCustomObject]@{
                    Id = $name
                    DisplayName = $displayName
                    Icon = $icon
                    CustomIcon = $customIcon
                    Command = if ($command) { $command } else { "" }
                    Enabled = $hasCommand
                    Managed = $managed
                    Source = $p.Hive.ToLower()
                }
            }
        }

        $results | ConvertTo-Json -Depth 5
    "#;

    let output = run_ps(script)?;
    let trimmed = output.trim();

    if trimmed.is_empty() || trimmed == "null" {
        return Ok(vec![]);
    }

    let raw: serde_json::Value =
        serde_json::from_str(trimmed).map_err(|e| format!("JSON parse error: {}", e))?;

    let items = if raw.is_array() {
        raw.as_array().unwrap().clone()
    } else {
        vec![raw]
    };

    let mut entries = Vec::new();
    for item in items {
        let id = item["Id"].as_str().unwrap_or_default().to_string();
        let command = item["Command"].as_str().unwrap_or_default().to_string();
        let managed = item["Managed"].as_bool().unwrap_or(false);
        let (category, entry_type) = classify_entry(&command, managed);

        entries.push(RegistryEntry {
            id,
            display_name: item["DisplayName"].as_str().unwrap_or_default().to_string(),
            icon: item["Icon"].as_str().map(String::from),
            custom_icon: item["CustomIcon"].as_str().map(String::from),
            command,
            entry_type,
            enabled: item["Enabled"].as_bool().unwrap_or(false),
            category,
            managed,
            source: item["Source"].as_str().unwrap_or("hkcr").to_string(),
        });
    }

    let mut seen = std::collections::HashMap::new();
    for entry in &entries {
        let existing = seen.get(&entry.id);
        if existing.is_none() || entry.source == "hkcu" {
            seen.insert(entry.id.clone(), entry.clone());
        }
    }

    Ok(seen.into_values().collect())
}

pub fn add_entry(
    name: &str,
    display_name: &str,
    icon: &str,
    command: &str,
    source: &str,
) -> Result<(), String> {
    let hive = if source == "hkcu" {
        "HKCU:\\Software\\Classes"
    } else {
        "HKCR:"
    };

    let script = format!(
        r#"
        New-PSDrive -Name HKCR -PSProvider Registry -Root HKEY_CLASSES_ROOT -ErrorAction SilentlyContinue | Out-Null

        $paths = @(
            "{hive}\Directory\shell\{name}",
            "{hive}\Directory\Background\shell\{name}"
        )

        foreach ($p in $paths) {{
            New-Item -Path "$p\command" -Force | Out-Null
            Set-ItemProperty -Path $p -Name "(Default)" -Value "{display_name}"
            Set-ItemProperty -Path $p -Name "Icon" -Value "{icon}"
            Set-ItemProperty -Path $p -Name "Extended" -Value ""
            Set-ItemProperty -Path $p -Name "ManagedBy" -Value "ContextMenuManager"
            Set-ItemProperty -Path "$p\command" -Name "(Default)" -Value '{command}'
        }}
        "#,
        hive = hive,
        name = name.replace('\'', "''"),
        display_name = display_name.replace('\'', "''"),
        icon = icon.replace('\'', "''"),
        command = command.replace('\'', "''"),
    );

    run_ps(&script)?;
    Ok(())
}

pub fn remove_entry(name: &str, source: &str) -> Result<(), String> {
    let hive = if source == "hkcu" {
        "HKCU:\\Software\\Classes"
    } else {
        "HKCR:"
    };

    let script = format!(
        r#"
        New-PSDrive -Name HKCR -PSProvider Registry -Root HKEY_CLASSES_ROOT -ErrorAction SilentlyContinue | Out-Null
        Remove-Item -Path "{hive}\Directory\shell\{name}" -Recurse -Force -ErrorAction SilentlyContinue
        Remove-Item -Path "{hive}\Directory\Background\shell\{name}" -Recurse -Force -ErrorAction SilentlyContinue
        "#,
        hive = hive,
        name = name.replace('\'', "''"),
    );

    run_ps(&script)?;
    Ok(())
}

pub fn set_enabled(name: &str, source: &str, enabled: bool) -> Result<(), String> {
    let hive = if source == "hkcu" {
        "HKCU:\\Software\\Classes"
    } else {
        "HKCR:"
    };

    let (from, to) = if enabled {
        ("command_disabled", "command")
    } else {
        ("command", "command_disabled")
    };

    let script = format!(
        r#"
        New-PSDrive -Name HKCR -PSProvider Registry -Root HKEY_CLASSES_ROOT -ErrorAction SilentlyContinue | Out-Null

        $paths = @(
            "{hive}\Directory\shell\{name}",
            "{hive}\Directory\Background\shell\{name}"
        )

        foreach ($p in $paths) {{
            if (Test-Path "$p\{from}") {{
                Rename-Item -Path "$p\{from}" -NewName "{to}" -ErrorAction SilentlyContinue
            }}
        }}
        "#,
        hive = hive,
        name = name.replace('\'', "''"),
        from = from,
        to = to,
    );

    run_ps(&script)?;
    Ok(())
}

pub fn update_entry(
    name: &str,
    source: &str,
    display_name: Option<&str>,
    icon: Option<&str>,
    command: Option<&str>,
) -> Result<(), String> {
    let hive = if source == "hkcu" {
        "HKCU:\\Software\\Classes"
    } else {
        "HKCR:"
    };

    let mut set_commands = String::new();

    if let Some(dn) = display_name {
        set_commands.push_str(&format!(
            "Set-ItemProperty -Path $p -Name '(Default)' -Value '{}'\n",
            dn.replace('\'', "''")
        ));
    }
    if let Some(ic) = icon {
        set_commands.push_str(&format!(
            "Set-ItemProperty -Path $p -Name 'Icon' -Value '{}'\n",
            ic.replace('\'', "''")
        ));
    }
    if let Some(cmd) = command {
        set_commands.push_str(&format!(
            "Set-ItemProperty -Path \"$p\\command\" -Name '(Default)' -Value '{}'\n",
            cmd.replace('\'', "''")
        ));
    }

    let script = format!(
        r#"
        New-PSDrive -Name HKCR -PSProvider Registry -Root HKEY_CLASSES_ROOT -ErrorAction SilentlyContinue | Out-Null

        $paths = @(
            "{hive}\Directory\shell\{name}",
            "{hive}\Directory\Background\shell\{name}"
        )

        foreach ($p in $paths) {{
            {set_commands}
        }}
        "#,
        hive = hive,
        name = name.replace('\'', "''"),
        set_commands = set_commands,
    );

    run_ps(&script)?;
    Ok(())
}

pub fn set_custom_icon(name: &str, source: &str, icon_path: &str) -> Result<(), String> {
    let hive = if source == "hkcu" {
        "HKCU:\\Software\\Classes"
    } else {
        "HKCR:"
    };

    let script = format!(
        r#"
        New-PSDrive -Name HKCR -PSProvider Registry -Root HKEY_CLASSES_ROOT -ErrorAction SilentlyContinue | Out-Null

        $paths = @(
            "{hive}\Directory\shell\{name}",
            "{hive}\Directory\Background\shell\{name}"
        )

        foreach ($p in $paths) {{
            Set-ItemProperty -Path $p -Name "Icon" -Value "{icon_path}"
            Set-ItemProperty -Path $p -Name "CustomIcon" -Value "{icon_path}"
        }}
        "#,
        hive = hive,
        name = name.replace('\'', "''"),
        icon_path = icon_path.replace('\'', "''"),
    );

    run_ps(&script)?;
    Ok(())
}

pub fn extract_icon(icon_source: &str) -> Result<String, String> {
    let cache_dir = dirs::data_local_dir()
        .unwrap_or_default()
        .join("context-menu-manager")
        .join("icons");

    std::fs::create_dir_all(&cache_dir)
        .map_err(|e| format!("Failed to create icon cache dir: {}", e))?;

    let safe_name = icon_source
        .replace(['\\', '/', ':', ' ', ',', '%'], "_")
        .replace('.', "_");
    let output_path = cache_dir.join(format!("{}.png", safe_name));

    if output_path.exists() {
        let bytes = std::fs::read(&output_path)
            .map_err(|e| format!("Failed to read cached icon: {}", e))?;
        let b64 = base64::engine::general_purpose::STANDARD.encode(&bytes);
        return Ok(format!("data:image/png;base64,{}", b64));
    }

    let output_str = output_path.to_string_lossy().to_string();

    // Handles: path.exe, path.exe,N, path.dll,N, path.ico, %EnvVar%\path
    let script = format!(
        r#"
        Add-Type -AssemblyName System.Drawing

        Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public class IconExtractorNative {{
    [DllImport("Shell32.dll", CharSet = CharSet.Auto)]
    public static extern int ExtractIconEx(string lpszFile, int nIconIndex, IntPtr[] phiconLarge, IntPtr[] phiconSmall, int nIcons);

    [DllImport("User32.dll")]
    public static extern bool DestroyIcon(IntPtr hIcon);
}}
"@ -ErrorAction SilentlyContinue

        try {{
            $raw = [Environment]::ExpandEnvironmentVariables("{source}")
            $filePath = $raw
            $iconIndex = 0

            if ($raw -match '^(.+),(-?\d+)$') {{
                $filePath = $Matches[1].Trim('"')
                $iconIndex = [int]$Matches[2]
            }}

            $filePath = $filePath.Trim('"')

            if (-not (Test-Path $filePath)) {{
                Write-Output "FILE_NOT_FOUND"
                return
            }}

            $icon = $null

            if ($filePath -match '\.(dll|cpl)$' -or $iconIndex -ne 0) {{
                $large = [IntPtr[]]::new(1)
                $small = [IntPtr[]]::new(1)
                $count = [IconExtractorNative]::ExtractIconEx($filePath, $iconIndex, $large, $small, 1)
                if ($count -gt 0 -and $large[0] -ne [IntPtr]::Zero) {{
                    $icon = [System.Drawing.Icon]::FromHandle($large[0]).Clone()
                    [IconExtractorNative]::DestroyIcon($large[0])
                }}
                if ($small[0] -ne [IntPtr]::Zero) {{
                    [IconExtractorNative]::DestroyIcon($small[0])
                }}
            }}

            if (-not $icon) {{
                $icon = [System.Drawing.Icon]::ExtractAssociatedIcon($filePath)
            }}

            if ($icon) {{
                $bmp = $icon.ToBitmap()
                $bmp.Save("{output}", [System.Drawing.Imaging.ImageFormat]::Png)
                $bmp.Dispose()
                $icon.Dispose()
                Write-Output "OK"
            }} else {{
                Write-Output "NO_ICON"
            }}
        }} catch {{
            Write-Output "ERROR: $($_.Exception.Message)"
        }}
        "#,
        source = icon_source.replace('"', r#""""#),
        output = output_str.replace('"', r#""""#),
    );

    let result = run_ps(&script)?;
    let trimmed = result.trim();

    if trimmed.starts_with("OK") {
        let bytes = std::fs::read(&output_path)
            .map_err(|e| format!("Failed to read extracted icon: {}", e))?;
        let b64 = base64::engine::general_purpose::STANDARD.encode(&bytes);
        Ok(format!("data:image/png;base64,{}", b64))
    } else {
        Err(format!("Icon extraction failed: {}", trimmed))
    }
}

/// Reads Windows accent color from DWM registry (AABBGGRR format) and returns #RRGGBB
pub fn get_accent_color() -> Result<String, String> {
    let script = r##"
        try {
            $dwm = Get-ItemProperty -Path 'HKCU:\Software\Microsoft\Windows\DWM' -Name 'AccentColor' -ErrorAction Stop
            $val = [uint32]$dwm.AccentColor
            $r = $val -band 0xFF
            $g = ($val -shr 8) -band 0xFF
            $b = ($val -shr 16) -band 0xFF
            Write-Output ("#{0:X2}{1:X2}{2:X2}" -f $r, $g, $b)
        } catch {
            Write-Output "#60CDFF"
        }
    "##;
    let result = run_ps(script)?;
    Ok(result.trim().to_string())
}

pub fn build_command(entry_type: &str, exec_path: &str, cli_command: &str) -> String {
    match entry_type {
        "cli" => format!(
            "powershell.exe -NoExit -Command \"cd \\\"%V\\\"; {}\"",
            cli_command
        ),
        _ => format!("\"{}\" \"%V\"", exec_path),
    }
}
