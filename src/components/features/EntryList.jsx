import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EntryCard } from "./EntryCard";

function Section({ title, entries, defaultOpen = true, onToggle, onEdit, onDelete, iconSrcMap, depth = 0, children }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div style={{ marginBottom: depth === 0 ? 12 : 4, marginLeft: depth > 0 ? 14 : 0 }}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 mb-1 cursor-pointer group w-full text-left rounded-[4px] hover:bg-[var(--bg-subtle)] transition-colors duration-75"
        style={{ padding: "4px 8px" }}
      >
        <motion.svg
          width="8"
          height="8"
          viewBox="0 0 8 8"
          fill="currentColor"
          className="text-[var(--text-tertiary)] flex-shrink-0"
          animate={{ rotate: open ? 90 : 0 }}
          transition={{ duration: 0.12 }}
        >
          <path d="M2 0.5l4.5 3.5-4.5 3.5V0.5z" />
        </motion.svg>
        <span className={`font-semibold text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors ${
          depth === 0 ? "text-[12px]" : "text-[11px]"
        }`}>
          {title}
        </span>
        <span className="text-[10px] text-[var(--text-tertiary)] tabular-nums">
          {entries.length}
        </span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="overflow-hidden"
          >
            {/* Entries first */}
            {entries.length > 0 && (
              <div className="flex flex-col gap-px">
                <AnimatePresence>
                  {entries.map((entry) => (
                    <EntryCard
                      key={`${entry.source}-${entry.id}`}
                      entry={entry}
                      onToggle={onToggle}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      cachedIconSrc={iconSrcMap?.[entry.id]}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}
            {/* Sub-sections after */}
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function NestedSections({
  sections,
  entries,
  assignments,
  parentId = null,
  depth = 0,
  onToggle,
  onEdit,
  onDelete,
  iconSrcMap,
}) {
  const childSections = sections.filter((s) => (s.parentId || null) === parentId);

  return childSections.map((section) => {
    const sectionEntries = entries.filter(
      (e) => (assignments || {})[e.id] === section.id
    );

    const hasChildren = sections.some((s) => s.parentId === section.id);
    if (sectionEntries.length === 0 && !hasChildren) return null;

    return (
      <Section
        key={section.id}
        title={section.name}
        entries={sectionEntries}
        defaultOpen={true}
        onToggle={onToggle}
        onEdit={onEdit}
        onDelete={onDelete}
        iconSrcMap={iconSrcMap}
        depth={depth}
      >
        <NestedSections
          sections={sections}
          entries={entries}
          assignments={assignments}
          parentId={section.id}
          depth={depth + 1}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
          iconSrcMap={iconSrcMap}
        />
      </Section>
    );
  });
}

export function EntryList({
  entries,
  loading,
  error,
  onToggle,
  onEdit,
  onDelete,
  onRefresh,
  iconSrcMap,
  sections,
  assignments,
}) {
  if (loading) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-[var(--text-secondary)]">Cargando entradas del registro...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-[var(--danger)] mb-3">No se pudo leer el registro</p>
        <button
          onClick={onRefresh}
          className="text-xs text-[var(--accent)] hover:underline cursor-pointer"
        >
          Reintentar
        </button>
      </div>
    );
  }

  if (entries.length === 0) {
    return (
      <div className="p-8 text-center">
        <p className="text-sm text-[var(--text-secondary)]">No se encontraron entradas</p>
      </div>
    );
  }

  const hasSections = sections && sections.length > 0;

  if (!hasSections) {
    const apps = entries.filter((e) => e.category === "app");
    const system = entries.filter((e) => e.category === "system");

    return (
      <div>
        {apps.length > 0 && (
          <Section
            title="Apps"
            entries={apps}
            defaultOpen={true}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
            iconSrcMap={iconSrcMap}
          />
        )}
        {system.length > 0 && (
          <Section
            title="Funcionalidades Windows"
            entries={system}
            defaultOpen={true}
            onToggle={onToggle}
            onEdit={onEdit}
            onDelete={onDelete}
            iconSrcMap={iconSrcMap}
          />
        )}
      </div>
    );
  }

  const assignedIds = new Set(Object.keys(assignments || {}));
  const unassigned = entries.filter((e) => !assignedIds.has(e.id));

  return (
    <div>
      <NestedSections
        sections={sections}
        entries={entries}
        assignments={assignments}
        parentId={null}
        depth={0}
        onToggle={onToggle}
        onEdit={onEdit}
        onDelete={onDelete}
        iconSrcMap={iconSrcMap}
      />
      {unassigned.length > 0 && (
        <Section
          title="Sin categoria"
          entries={unassigned}
          defaultOpen={true}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
          iconSrcMap={iconSrcMap}
        />
      )}
    </div>
  );
}
