import { useState, useEffect } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { Dialog, DialogTitle, DialogClose } from "../ui/Dialog";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";

export function EditEntryDialog({ open: isOpen, onOpenChange, entry, onSave, onSetCustomIcon }) {
  const [displayName, setDisplayName] = useState("");
  const [icon, setIcon] = useState("");
  const [command, setCommand] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (entry) {
      setDisplayName(entry.display_name || "");
      setIcon(entry.custom_icon || entry.icon || "");
      setCommand(entry.command || "");
    }
  }, [entry]);

  if (!entry) return null;

  const canEditAll = entry.managed;

  async function handleBrowseIcon() {
    const selected = await open({
      filters: [{ name: "Iconos", extensions: ["ico", "exe", "png"] }],
      multiple: false,
    });
    if (selected) setIcon(selected);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (canEditAll) {
        await onSave(entry.id, entry.source, {
          displayName: displayName !== entry.display_name ? displayName : null,
          icon: icon !== (entry.icon || "") ? icon : null,
          command: command !== entry.command ? command : null,
        });
      } else {
        if (icon !== (entry.custom_icon || entry.icon || "")) {
          await onSetCustomIcon(entry.id, entry.source, icon);
        }
      }
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTitle>
        Editar: {entry.display_name}
      </DialogTitle>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {canEditAll && (
          <Input
            label="Nombre mostrado"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
          />
        )}

        <div className="flex gap-2">
          <div className="flex-1">
            <Input
              label="Icono"
              placeholder="C:\...\icon.ico"
              value={icon}
              onChange={(e) => setIcon(e.target.value)}
            />
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="self-end"
            onClick={handleBrowseIcon}
          >
            Explorar
          </Button>
        </div>

        {canEditAll && (
          <Input
            label="Comando"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
          />
        )}

        {!canEditAll && (
          <p className="text-[11px] text-[var(--text-tertiary)]">
            Solo se puede cambiar el icono de entradas externas o del sistema.
          </p>
        )}

        <div className="flex justify-end gap-2 mt-2">
          <DialogClose>
            <Button type="button" variant="ghost">Cancelar</Button>
          </DialogClose>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? "Guardando..." : "Guardar"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
