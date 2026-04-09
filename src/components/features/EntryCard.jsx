import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { invoke } from "@tauri-apps/api/core";
import { Toggle } from "../ui/Toggle";
import { Badge } from "../ui/Badge";
import { IconButton } from "../ui/IconButton";
import { Tooltip } from "../ui/Tooltip";

function useIconSrc(iconPath) {
  const [src, setSrc] = useState(null);

  useEffect(() => {
    if (!iconPath) { setSrc(null); return; }

    invoke("extract_icon", { iconSource: iconPath })
      .then((dataUri) => setSrc(dataUri))
      .catch(() => setSrc(null));
  }, [iconPath]);

  return src;
}

function extractExeFromCommand(command) {
  if (!command) return null;
  const quoted = command.match(/"([^"]+\.exe)"/i);
  if (quoted) return quoted[1];
  const unquoted = command.match(/([a-z]:\\[^\s"]+\.exe)/i);
  if (unquoted) return unquoted[1];
  return null;
}

export function EntryCard({ entry, onToggle, onEdit, onDelete, cachedIconSrc }) {
  const displayIcon = entry.custom_icon || entry.icon || extractExeFromCommand(entry.command);
  const hookIconSrc = useIconSrc(cachedIconSrc !== undefined ? null : displayIcon);
  const iconSrc = cachedIconSrc ?? hookIconSrc;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.15 }}
    >
      <div
        className="flex items-center gap-3 rounded-md hover:bg-[var(--bg-card-hover)] transition-colors duration-75 group"
        style={{ padding: "6px 10px" }}
      >
        {/* Icon */}
        <div className="w-9 h-9 rounded-[6px] bg-[var(--bg-subtle)] flex items-center justify-center flex-shrink-0 overflow-hidden border border-[var(--stroke-subtle)]">
          {iconSrc ? (
            <img
              src={iconSrc}
              alt=""
              className="w-6 h-6 object-contain"
              onError={(e) => { e.target.style.display = "none"; }}
            />
          ) : (
            <span className="text-[12px] font-semibold text-[var(--text-tertiary)]">
              {entry.id.charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[13px] font-medium text-[var(--text-primary)] truncate">
              {entry.display_name}
            </span>
            {!entry.managed && entry.category === "app" && (
              <Badge>externa</Badge>
            )}
          </div>
          <div className="flex items-center gap-1.5 mt-px">
            <Badge variant="accent">{entry.type === "cli" ? "CLI" : "GUI"}</Badge>
            <span className="text-[11px] text-[var(--text-tertiary)] truncate">
              {entry.type === "cli"
                ? entry.command.split(";").pop()?.trim().replace(/"/g, "") || entry.id
                : entry.command.split("\\").pop()?.replace(/"/g, "").replace(" %V", "").replace(' "%V"', "") || entry.id
              }
            </span>
          </div>
        </div>

        {/* Toggle */}
        <Toggle
          checked={entry.enabled}
          onCheckedChange={(checked) => onToggle(entry.id, entry.source, checked)}
        />

        {/* Actions */}
        <div className="flex items-center gap-px opacity-0 group-hover:opacity-100 transition-opacity duration-100">
          <Tooltip content="Editar">
            <IconButton onClick={() => onEdit(entry)} aria-label="Editar">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
              </svg>
            </IconButton>
          </Tooltip>

          {entry.managed && (
            <Tooltip content="Eliminar">
              <IconButton
                onClick={() => onDelete(entry.id, entry.source)}
                aria-label="Eliminar"
                className="hover:!text-[var(--danger)]"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                </svg>
              </IconButton>
            </Tooltip>
          )}
        </div>
      </div>
    </motion.div>
  );
}
