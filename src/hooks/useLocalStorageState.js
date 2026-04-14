import { useEffect, useState } from 'react';
import { loadPersistentState, savePersistentState } from '../utils/persistentStorage';

export const useLocalStorageState = (key, initialValue, migrate) => {
  const [state, setState] = useState(() => {
    try {
      const persisted = loadPersistentState(key);
      if (!persisted) return initialValue;
      return migrate ? migrate(persisted) : persisted;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    savePersistentState(key, state);
  }, [key, state]);

  return [state, setState];
};
