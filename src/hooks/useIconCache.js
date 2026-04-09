import { useState, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";

function extractExeFromCommand(command) {
  if (!command) return null;
  const quoted = command.match(/"([^"]+\.exe)"/i);
  if (quoted) return quoted[1];
  const unquoted = command.match(/([a-z]:\\[^\s"]+\.exe)/i);
  if (unquoted) return unquoted[1];
  return null;
}

export function useIconCache(entries) {
  const [iconMap, setIconMap] = useState({});
  const loadedRef = useRef(new Set());

  useEffect(() => {
    for (const entry of entries) {
      if (loadedRef.current.has(entry.id)) continue;

      const iconPath = entry.custom_icon || entry.icon || extractExeFromCommand(entry.command);
      if (!iconPath) continue;

      loadedRef.current.add(entry.id);

      invoke("extract_icon", { iconSource: iconPath })
        .then((dataUri) => {
          setIconMap((prev) => ({ ...prev, [entry.id]: dataUri }));
        })
        .catch(() => {});
    }
  }, [entries]);

  return iconMap;
}
