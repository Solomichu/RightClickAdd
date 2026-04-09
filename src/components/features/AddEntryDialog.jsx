import { useState, useEffect } from "react";
import { open } from "@tauri-apps/plugin-dialog";
import { Dialog, DialogTitle, DialogClose } from "../ui/Dialog";
import { Input } from "../ui/Input";
import { Button } from "../ui/Button";

function OptionCard({ selected, onClick, children, className = "" }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex-1 px-3 py-2.5 rounded-[4px] cursor-pointer text-sm transition-colors duration-100 border ${
        selected
          ? "border-[var(--accent)] bg-[var(--accent-dim)] text-[var(--accent)]"
          : "border-[var(--stroke)] bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]"
      } ${className}`}
    >
      {children}
    </button>
  );
}

export function AddEntryDialog({ open: isOpen, onOpenChange, onAdd, getBuildCommand }) {
  const [name, setName] = useState("");
  const [entryType, setEntryType] = useState("gui");
  const [execPath, setExecPath] = useState("");
  const [cliCommand, setCliCommand] = useState("");
  const [iconPath, setIconPath] = useState("");
  const [source, setSource] = useState("hkcu");
  const [preview, setPreview] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setName("");
      setEntryType("gui");
      setExecPath("");
      setCliCommand("");
      setIconPath("");
      setSource("hkcu");
      setPreview("");
    }
  }, [isOpen]);

  useEffect(() => {
    async function updatePreview() {
      if (entryType === "gui" && execPath) {
        const cmd = await getBuildCommand("gui", execPath, "");
        setPreview(cmd);
      } else if (entryType === "cli" && cliCommand) {
        const cmd = await getBuildCommand("cli", "", cliCommand);
        setPreview(cmd);
      } else {
        setPreview("");
      }
    }
    updatePreview();
  }, [entryType, execPath, cliCommand, getBuildCommand]);

  async function handleBrowseExe() {
    const selected = await open({
      filters: [{ name: "Ejecutables", extensions: ["exe"] }],
      multiple: false,
    });
    if (selected) {
      setExecPath(selected);
      if (!iconPath) setIconPath(selected);
      if (!name) {
        const fileName = selected.split("\\").pop().replace(".exe", "");
        setName(fileName);
      }
    }
  }

  async function handleBrowseIcon() {
    const selected = await open({
      filters: [{ name: "Iconos", extensions: ["ico", "exe", "png"] }],
      multiple: false,
    });
    if (selected) setIconPath(selected);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;

    setSubmitting(true);
    try {
      const command = entryType === "gui"
        ? await getBuildCommand("gui", execPath, "")
        : await getBuildCommand("cli", "", cliCommand);

      await onAdd({
        name: name.trim(),
        displayName: `Abrir con ${name.trim()}`,
        icon: iconPath || (entryType === "gui" ? execPath : ""),
        command,
        source,
      });
      onOpenChange(false);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogTitle>Anadir al menu contextual</DialogTitle>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Input
          label="Nombre"
          placeholder="Mi App"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        {/* Type selector */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-[var(--text-secondary)]">Tipo</label>
          <div className="flex gap-2">
            <OptionCard
              selected={entryType === "gui"}
              onClick={() => setEntryType("gui")}
              className="text-center font-medium"
            >
              App GUI
            </OptionCard>
            <OptionCard
              selected={entryType === "cli"}
              onClick={() => setEntryType("cli")}
              className="text-center font-medium"
            >
              CLI
            </OptionCard>
          </div>
        </div>

        {/* GUI fields */}
        {entryType === "gui" && (
          <div className="flex gap-2 items-end">
            <div className="flex-1">
              <Input
                label="Ejecutable"
                placeholder="C:\...\app.exe"
                value={execPath}
                onChange={(e) => setExecPath(e.target.value)}
                required
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mb-px"
              onClick={handleBrowseExe}
            >
              Explorar
            </Button>
          </div>
        )}

        {/* CLI fields */}
        {entryType === "cli" && (
          <div className="flex flex-col gap-4">
            <Input
              label="Comando"
              placeholder="claude, npm start, python..."
              value={cliCommand}
              onChange={(e) => setCliCommand(e.target.value)}
              required
            />
            <div className="flex gap-2 items-end">
              <div className="flex-1">
                <Input
                  label="Icono (opcional)"
                  placeholder="C:\...\icon.ico"
                  value={iconPath}
                  onChange={(e) => setIconPath(e.target.value)}
                />
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="mb-px"
                onClick={handleBrowseIcon}
              >
                Explorar
              </Button>
            </div>
          </div>
        )}

        {/* Source selector */}
        <div className="flex flex-col gap-2">
          <label className="text-xs font-medium text-[var(--text-secondary)]">Registro</label>
          <div className="flex gap-2">
            <OptionCard
              selected={source === "hkcu"}
              onClick={() => setSource("hkcu")}
              className="text-left text-xs"
            >
              <div className="font-semibold text-[13px]">HKCU</div>
              <div className="opacity-60 mt-0.5">Usuario actual, sin admin</div>
            </OptionCard>
            <OptionCard
              selected={source === "hkcr"}
              onClick={() => setSource("hkcr")}
              className="text-left text-xs"
            >
              <div className="font-semibold text-[13px]">HKCR</div>
              <div className="opacity-60 mt-0.5">Global, requiere admin</div>
            </OptionCard>
          </div>
        </div>

        {/* Preview */}
        {preview && (
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              Vista previa del comando
            </label>
            <code className="bg-[var(--bg-subtle)] border border-[var(--stroke)] rounded-[4px] px-3 py-2 text-[11px] text-[var(--text-secondary)] break-all leading-relaxed">
              {preview}
            </code>
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end gap-2 pt-2 border-t border-[var(--stroke-subtle)]">
          <DialogClose>
            <Button type="button" variant="ghost">Cancelar</Button>
          </DialogClose>
          <Button type="submit" variant="primary" disabled={submitting}>
            {submitting ? "Agregando..." : "Agregar"}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
