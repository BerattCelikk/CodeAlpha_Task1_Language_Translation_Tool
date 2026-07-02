import { useState, useCallback } from 'react';
import localforage from 'localforage';

export function useLocalForage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(initialValue);

  const load = useCallback(async () => {
    try {
      const stored = await localforage.getItem<T>(key);
      if (stored !== null) setValue(stored);
      return stored;
    } catch {
      return null;
    }
  }, [key]);

  const save = useCallback(async (newValue: T) => {
    try {
      await localforage.setItem(key, newValue);
      setValue(newValue);
    } catch { /* non-critical */ }
  }, [key]);

  const remove = useCallback(async () => {
    try {
      await localforage.removeItem(key);
      setValue(initialValue);
    } catch { /* ignore */ }
  }, [key, initialValue]);

  return { value, setValue, load, save, remove };
}
