import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
  closestCenter,
} from "@dnd-kit/core";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "../ui/Badge";
import { IconButton } from "../ui/IconButton";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";

function DraggableEntry({ entry, iconSrcMap }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: entry.id,
    data: { entry },
  });

  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={{ ...style, padding: "5px 10px" }}
      className={`flex items-center gap-3 rounded-md cursor-grab active:cursor-grabbing select-none transition-colors ${
        isDragging ? "opacity-30" : "hover:bg-[var(--bg-card-hover)]"
      }`}
    >
      <div className="w-8 h-8 rounded-[5px] bg-[var(--bg-subtle)] flex items-center justify-center flex-shrink-0 overflow-hidden border border-[var(--stroke-subtle)]">
        {iconSrcMap[entry.id] ? (
          <img src={iconSrcMap[entry.id]} alt="" className="w-5 h-5 object-contain" />
        ) : (
          <span className="text-[11px] font-semibold text-[var(--text-tertiary)]">
            {entry.id.charAt(0).toUpperCase()}
          </span>
        )}
      </div>
      <span className="text-[13px] text-[var(--text-primary)] truncate flex-1">
        {entry.display_name}
      </span>
      <Badge variant="accent" className="flex-shrink-0">
        {entry.type === "cli" ? "CLI" : "GUI"}
      </Badge>
    </div>
  );
}

function EntryOverlay({ entry, iconSrcMap }) {
  return (
    <div
      className="flex items-center gap-3 rounded-md bg-[var(--bg-solid)] border border-[var(--accent)] shadow-lg cursor-grabbing select-none"
      style={{ padding: "5px 10px" }}
    >
      <div className="w-8 h-8 rounded-[5px] bg-[var(--bg-subtle)] flex items-center justify-center flex-shrink-0 overflow-hidden border border-[var(--stroke-subtle)]">
        {iconSrcMap[entry.id] ? (
          <img src={iconSrcMap[entry.id]} alt="" className="w-5 h-5 object-contain" />
        ) : (
          <span className="text-[11px] font-semibold text-[var(--text-tertiary)]">
            {entry.id.charAt(0).toUpperCase()}
          </span>
        )}
      </div>
      <span className="text-[13px] text-[var(--text-primary)] truncate">
        {entry.display_name}
      </span>
    </div>
  );
}

function NestedSection({
  section,
  allEntries,
  iconSrcMap,
  sections,
  getEntriesForSection,
  getChildSections,
  renameSection,
  removeSection,
  addSection,
  depth = 0,
}) {
  const { setNodeRef, isOver } = useDroppable({ id: section.id });
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(section.name);
  const [collapsed, setCollapsed] = useState(false);
  const [showAddChild, setShowAddChild] = useState(false);
  const [childName, setChildName] = useState("");

  const sectionEntries = getEntriesForSection(section.id, allEntries);
  const childSections = getChildSections(section.id);

  function handleRename() {
    if (editName.trim() && editName !== section.name) {
      renameSection(section.id, editName.trim());
    }
    setEditing(false);
  }

  function handleAddChild(e) {
    e.preventDefault();
    if (childName.trim()) {
      addSection(childName.trim(), section.id);
      setChildName("");
      setShowAddChild(false);
    }
  }

  const isEmpty = sectionEntries.length === 0 && childSections.length === 0;

  return (
    <div
      ref={setNodeRef}
      className={`rounded-lg border transition-colors duration-100 ${
        isOver
          ? "border-[var(--accent)] bg-[var(--accent-dim)]"
          : depth === 0
            ? "border-[var(--stroke)] bg-[var(--bg-subtle)]"
            : "border-[var(--stroke-subtle)] bg-[var(--bg-card)]"
      }`}
      style={depth > 0 ? { marginTop: 6 } : undefined}
    >
      {/* Section header */}
      <div
        className="flex items-center gap-2 border-b border-[var(--stroke-subtle)]"
        style={{ padding: "7px 12px" }}
      >
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-4 h-4 flex items-center justify-center text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors cursor-pointer"
        >
          <svg
            width="10"
            height="10"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{
              transform: collapsed ? "rotate(-90deg)" : "rotate(0deg)",
              transition: "transform 0.15s ease",
            }}
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </button>

        {editing ? (
          <form
            onSubmit={(e) => { e.preventDefault(); handleRename(); }}
            className="flex-1 flex gap-1"
          >
            <input
              autoFocus
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={handleRename}
              className="flex-1 bg-transparent text-[13px] font-semibold text-[var(--text-primary)] outline-none border-b border-[var(--accent)]"
            />
          </form>
        ) : (
          <span className={`flex-1 font-semibold text-[var(--text-primary)] ${
            depth === 0 ? "text-[13px]" : "text-[12px]"
          }`}>
            {section.name}
          </span>
        )}

        <span className="text-[10px] text-[var(--text-tertiary)] tabular-nums">
          {sectionEntries.length}
        </span>

        <div className="flex items-center gap-px">
          <IconButton
            onClick={() => setShowAddChild(true)}
            aria-label="Agregar sub-seccion"
            title="Agregar sub-seccion"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </IconButton>
          <IconButton
            onClick={() => { setEditName(section.name); setEditing(true); }}
            aria-label="Renombrar"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
            </svg>
          </IconButton>
          <IconButton
            onClick={() => removeSection(section.id)}
            aria-label="Eliminar seccion"
            className="hover:!text-[var(--danger)]"
          >
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </IconButton>
        </div>
      </div>

      {/* Content */}
      {!collapsed && (
        <div style={{ padding: isEmpty ? 0 : "4px 0" }}>
          {/* Add sub-section form */}
          {showAddChild && (
            <div style={{ padding: "8px 12px" }}>
              <form onSubmit={handleAddChild} className="flex gap-2">
                <div className="flex-1">
                  <Input
                    placeholder="Nombre de sub-seccion..."
                    value={childName}
                    onChange={(e) => setChildName(e.target.value)}
                    autoFocus
                  />
                </div>
                <Button type="submit" variant="primary" size="sm">Crear</Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setShowAddChild(false)}>
                  Cancelar
                </Button>
              </form>
            </div>
          )}

          {/* Direct entries FIRST */}
          {sectionEntries.length > 0 && (
            <div className="flex flex-col gap-px">
              <AnimatePresence>
                {sectionEntries.map((entry) => (
                  <motion.div
                    key={entry.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.12 }}
                  >
                    <DraggableEntry entry={entry} iconSrcMap={iconSrcMap} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}

          {/* Child sections AFTER entries */}
          {childSections.length > 0 && (
            <div style={{ padding: "2px 10px 6px" }}>
              {childSections.map((child) => (
                <NestedSection
                  key={child.id}
                  section={child}
                  allEntries={allEntries}
                  iconSrcMap={iconSrcMap}
                  sections={sections}
                  getEntriesForSection={getEntriesForSection}
                  getChildSections={getChildSections}
                  renameSection={renameSection}
                  removeSection={removeSection}
                  addSection={addSection}
                  depth={depth + 1}
                />
              ))}
            </div>
          )}

          {/* Empty state */}
          {isEmpty && !showAddChild && (
            <p className="text-[11px] text-[var(--text-tertiary)] text-center py-3">
              Arrastra entradas aqui
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function SectionsView({
  entries,
  sections,
  iconSrcMap,
  getEntriesForSection,
  getUnassignedEntries,
  getChildSections,
  getRootSections,
  addSection,
  renameSection,
  removeSection,
  assignEntry,
  unassignEntry,
}) {
  const [activeEntry, setActiveEntry] = useState(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  function handleDragStart(event) {
    setActiveEntry(event.active.data.current?.entry || null);
  }

  function handleDragEnd(event) {
    const { active, over } = event;
    setActiveEntry(null);

    if (!over) return;

    const entryId = active.id;
    const targetSectionId = over.id;

    if (targetSectionId === "__unassigned") {
      unassignEntry(entryId);
    } else {
      assignEntry(entryId, targetSectionId);
    }
  }

  function handleAddSection(e) {
    e.preventDefault();
    if (newName.trim()) {
      addSection(newName.trim());
      setNewName("");
      setShowAdd(false);
    }
  }

  const allEntries = entries;
  const unassigned = getUnassignedEntries(allEntries);
  const rootSections = getRootSections ? getRootSections() : sections.filter((s) => !s.parentId);

  const UnassignedSection = () => {
    const { setNodeRef, isOver } = useDroppable({ id: "__unassigned" });
    return (
      <div
        ref={setNodeRef}
        className={`rounded-lg border transition-colors duration-100 ${
          isOver
            ? "border-[var(--accent)] bg-[var(--accent-dim)]"
            : "border-[var(--stroke)] bg-[var(--bg-subtle)]"
        }`}
      >
        <div
          className="flex items-center gap-2 border-b border-[var(--stroke-subtle)]"
          style={{ padding: "7px 12px" }}
        >
          <span className="flex-1 text-[13px] font-semibold text-[var(--text-primary)]">
            Sin seccion
          </span>
          <span className="text-[10px] text-[var(--text-tertiary)] tabular-nums">
            {unassigned.length}
          </span>
        </div>
        <div style={{ padding: unassigned.length > 0 ? "4px 0" : 0 }}>
          {unassigned.length === 0 ? (
            <p className="text-[11px] text-[var(--text-tertiary)] text-center py-3">
              Todas las entradas estan asignadas
            </p>
          ) : (
            <div className="flex flex-col gap-px">
              <AnimatePresence>
                {unassigned.map((entry) => (
                  <motion.div
                    key={entry.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.12 }}
                  >
                    <DraggableEntry entry={entry} iconSrcMap={iconSrcMap} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="flex flex-col gap-3">
        {/* Add root section button */}
        <div className="flex items-center gap-2">
          {showAdd ? (
            <form onSubmit={handleAddSection} className="flex gap-2 flex-1">
              <div className="flex-1">
                <Input
                  placeholder="Nombre de la seccion..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  autoFocus
                />
              </div>
              <Button type="submit" variant="primary" size="sm">Crear</Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowAdd(false)}>
                Cancelar
              </Button>
            </form>
          ) : (
            <Button variant="ghost" size="sm" onClick={() => setShowAdd(true)}>
              + Nueva seccion
            </Button>
          )}
        </div>

        {/* Unassigned entries */}
        <UnassignedSection />

        {/* Root sections with nested children */}
        {rootSections.map((section) => (
          <NestedSection
            key={section.id}
            section={section}
            allEntries={allEntries}
            iconSrcMap={iconSrcMap}
            sections={sections}
            getEntriesForSection={getEntriesForSection}
            getChildSections={getChildSections}
            renameSection={renameSection}
            removeSection={removeSection}
            addSection={addSection}
          />
        ))}
      </div>

      <DragOverlay>
        {activeEntry && (
          <EntryOverlay entry={activeEntry} iconSrcMap={iconSrcMap} />
        )}
      </DragOverlay>
    </DndContext>
  );
}
