import { useState, useCallback } from "react";

const STORAGE_KEY = "cmm-sections";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { sections: [], assignments: {} };
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function useSections(entries) {
  const [state, setState] = useState(loadState);

  const persist = useCallback((updater) => {
    setState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      saveState(next);
      return next;
    });
  }, []);

  const addSection = useCallback((name, parentId = null) => {
    persist((prev) => {
      const id = `section-${Date.now()}`;
      return {
        ...prev,
        sections: [...prev.sections, { id, name, parentId }],
      };
    });
  }, [persist]);

  const renameSection = useCallback((sectionId, name) => {
    persist((prev) => ({
      ...prev,
      sections: prev.sections.map((s) =>
        s.id === sectionId ? { ...s, name } : s
      ),
    }));
  }, [persist]);

  const removeSection = useCallback((sectionId) => {
    persist((prev) => {
      // Collect all descendant section IDs recursively
      const toRemove = new Set();
      const collect = (id) => {
        toRemove.add(id);
        prev.sections.filter((s) => s.parentId === id).forEach((s) => collect(s.id));
      };
      collect(sectionId);

      const newAssignments = { ...prev.assignments };
      for (const [entryId, sid] of Object.entries(newAssignments)) {
        if (toRemove.has(sid)) delete newAssignments[entryId];
      }
      return {
        sections: prev.sections.filter((s) => !toRemove.has(s.id)),
        assignments: newAssignments,
      };
    });
  }, [persist]);

  const assignEntry = useCallback((entryId, sectionId) => {
    persist((prev) => ({
      ...prev,
      assignments: { ...prev.assignments, [entryId]: sectionId },
    }));
  }, [persist]);

  const unassignEntry = useCallback((entryId) => {
    persist((prev) => {
      const newAssignments = { ...prev.assignments };
      delete newAssignments[entryId];
      return { ...prev, assignments: newAssignments };
    });
  }, [persist]);

  const moveSection = useCallback((sectionId, newParentId) => {
    persist((prev) => {
      // Prevent circular nesting
      if (newParentId) {
        let current = newParentId;
        while (current) {
          if (current === sectionId) return prev; // would create cycle
          const parent = prev.sections.find((s) => s.id === current);
          current = parent?.parentId || null;
        }
      }
      return {
        ...prev,
        sections: prev.sections.map((s) =>
          s.id === sectionId ? { ...s, parentId: newParentId } : s
        ),
      };
    });
  }, [persist]);

  const getEntriesForSection = useCallback((sectionId, allEntries) => {
    return allEntries.filter((e) => state.assignments[e.id] === sectionId);
  }, [state.assignments]);

  const getUnassignedEntries = useCallback((allEntries) => {
    const assigned = new Set(Object.keys(state.assignments));
    return allEntries.filter((e) => !assigned.has(e.id));
  }, [state.assignments]);

  const getChildSections = useCallback((parentId) => {
    return state.sections.filter((s) => (s.parentId || null) === parentId);
  }, [state.sections]);

  const getRootSections = useCallback(() => {
    return state.sections.filter((s) => !s.parentId);
  }, [state.sections]);

  return {
    sections: state.sections,
    assignments: state.assignments,
    addSection,
    renameSection,
    removeSection,
    assignEntry,
    unassignEntry,
    moveSection,
    getEntriesForSection,
    getUnassignedEntries,
    getChildSections,
    getRootSections,
  };
}
