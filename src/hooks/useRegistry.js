import { useState, useEffect, useCallback } from "react";
import { invoke } from "@tauri-apps/api/core";

export function useRegistry() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await invoke("list_entries");
      setEntries(result);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const addEntry = useCallback(
    async ({ name, displayName, icon, command, source }) => {
      await invoke("add_entry", {
        name,
        displayName,
        icon: icon || "",
        command,
        source,
      });
      await refresh();
    },
    [refresh]
  );

  const removeEntry = useCallback(
    async (name, source) => {
      await invoke("remove_entry", { name, source });
      await refresh();
    },
    [refresh]
  );

  const toggleEntry = useCallback(
    async (name, source, enabled) => {
      await invoke("set_enabled", { name, source, enabled });
      await refresh();
    },
    [refresh]
  );

  const updateEntry = useCallback(
    async (name, source, updates) => {
      await invoke("update_entry", {
        name,
        source,
        displayName: updates.displayName || null,
        icon: updates.icon || null,
        command: updates.command || null,
      });
      await refresh();
    },
    [refresh]
  );

  const setCustomIcon = useCallback(
    async (name, source, iconPath) => {
      await invoke("set_custom_icon", { name, source, iconPath });
      await refresh();
    },
    [refresh]
  );

  const getBuildCommand = useCallback(async (entryType, execPath, cliCommand) => {
    return await invoke("build_command", {
      entryType,
      execPath: execPath || "",
      cliCommand: cliCommand || "",
    });
  }, []);

  const apps = entries.filter((e) => e.category === "app");
  const system = entries.filter((e) => e.category === "system");

  return {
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
  };
}
