import { useState, useCallback } from "react";
import { TooltipProvider } from "./components/ui/Tooltip";
import { ToastProvider, useToast } from "./components/ui/Toast";
import { Titlebar } from "./components/layout/Titlebar";
import { AppShell } from "./components/layout/AppShell";
import { ThemeToggle } from "./components/ThemeToggle";
import { Button } from "./components/ui/Button";
import { EntryList } from "./components/features/EntryList";
import { SectionsView } from "./components/features/SectionsView";
import { AddEntryDialog } from "./components/features/AddEntryDialog";
import { EditEntryDialog } from "./components/features/EditEntryDialog";
import { useTheme } from "./hooks/useTheme";
import { useRegistry } from "./hooks/useRegistry";
import { useSections } from "./hooks/useSections";
import { useIconCache } from "./hooks/useIconCache";

function TabBar({ activeTab, onTabChange }) {
  const tabs = [
    { id: "entries", label: "Entradas" },
    { id: "sections", label: "Secciones" },
  ];

  return (
    <div className="flex gap-1 border-b border-[var(--stroke-subtle)]" style={{ padding: '0 24px' }}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onTabChange(tab.id)}
          className={`px-3 py-2 text-[13px] font-medium cursor-pointer transition-colors duration-100 relative ${
            activeTab === tab.id
              ? "text-[var(--accent)]"
              : "text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
          }`}
        >
          {tab.label}
          {activeTab === tab.id && (
            <span className="absolute bottom-0 left-1 right-1 h-[2px] bg-[var(--accent)] rounded-full" />
          )}
        </button>
      ))}
    </div>
  );
}

function AppContent() {
  const toast = useToast();
  const {
    entries,
    apps,
    system,
    loading,
    error,
    refresh,
    addEntry,
    removeEntry,
    toggleEntry,
    updateEntry,
    setCustomIcon,
    getBuildCommand,
  } = useRegistry();

  const sectionsHook = useSections(entries);
  const iconSrcMap = useIconCache(entries);

  const [activeTab, setActiveTab] = useState("entries");
  const [addOpen, setAddOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);

  const handleToggle = useCallback(
    async (id, source, enabled) => {
      try {
        await toggleEntry(id, source, enabled);
        toast(enabled ? "Entrada activada" : "Entrada desactivada", "success");
      } catch (err) {
        toast(`Error: ${err}`, "error");
      }
    },
    [toggleEntry, toast]
  );

  const handleEdit = useCallback((entry) => {
    setEditingEntry(entry);
    setEditOpen(true);
  }, []);

  const handleDelete = useCallback(
    async (id, source) => {
      if (!window.confirm(`Eliminar "${id}" del menu contextual?`)) return;
      try {
        await removeEntry(id, source);
        toast("Entrada eliminada", "success");
      } catch (err) {
        toast(`Error: ${err}`, "error");
      }
    },
    [removeEntry, toast]
  );

  const handleAdd = useCallback(
    async (data) => {
      try {
        await addEntry(data);
        toast("Entrada agregada", "success");
      } catch (err) {
        toast(`Error: ${err}`, "error");
        throw err;
      }
    },
    [addEntry, toast]
  );

  const handleSave = useCallback(
    async (id, source, updates) => {
      try {
        await updateEntry(id, source, updates);
        toast("Entrada actualizada", "success");
      } catch (err) {
        toast(`Error: ${err}`, "error");
      }
    },
    [updateEntry, toast]
  );

  const handleSetCustomIcon = useCallback(
    async (id, source, iconPath) => {
      try {
        await setCustomIcon(id, source, iconPath);
        toast("Icono actualizado", "success");
      } catch (err) {
        toast(`Error: ${err}`, "error");
      }
    },
    [setCustomIcon, toast]
  );

  return (
    <>
      <AppShell
        titlebarChildren={
          <Titlebar>
            <ThemeToggle />
            {activeTab === "entries" && (
              <Button variant="primary" size="sm" onClick={() => setAddOpen(true)}>
                + Anadir
              </Button>
            )}
          </Titlebar>
        }
      >
        <TabBar activeTab={activeTab} onTabChange={setActiveTab} />

        <div className="flex-1 overflow-y-auto" style={{ padding: '16px 24px' }}>
          {activeTab === "entries" ? (
            <EntryList
              entries={entries}
              loading={loading}
              error={error}
              onToggle={handleToggle}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onRefresh={refresh}
              iconSrcMap={iconSrcMap}
              sections={sectionsHook.sections}
              assignments={sectionsHook.assignments}
            />
          ) : (
            <SectionsView
              entries={entries}
              sections={sectionsHook.sections}
              iconSrcMap={iconSrcMap}
              getEntriesForSection={sectionsHook.getEntriesForSection}
              getUnassignedEntries={sectionsHook.getUnassignedEntries}
              getChildSections={sectionsHook.getChildSections}
              getRootSections={sectionsHook.getRootSections}
              addSection={sectionsHook.addSection}
              renameSection={sectionsHook.renameSection}
              removeSection={sectionsHook.removeSection}
              assignEntry={sectionsHook.assignEntry}
              unassignEntry={sectionsHook.unassignEntry}
            />
          )}
        </div>
      </AppShell>

      <AddEntryDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onAdd={handleAdd}
        getBuildCommand={getBuildCommand}
      />

      <EditEntryDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        entry={editingEntry}
        onSave={handleSave}
        onSetCustomIcon={handleSetCustomIcon}
      />
    </>
  );
}

function App() {
  useTheme();

  return (
    <TooltipProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </TooltipProvider>
  );
}

export default App;
