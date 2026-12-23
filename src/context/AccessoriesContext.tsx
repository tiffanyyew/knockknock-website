import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react';
import type { AccessoryItem } from '../data/accessories';
import { phoneCaseProducts, keychainProducts } from '../data/accessories';
import { getAllAccessories } from '../lib/accessoriesService';

type AccessoriesContextValue = {
  phoneCases: AccessoryItem[];
  keychains: AccessoryItem[];
  loading: boolean;
  /** True once the list comes from the database instead of the built-in one. */
  loaded: boolean;
  reload: () => Promise<void>;
};

const AccessoriesContext = createContext<AccessoriesContextValue>({
  phoneCases: phoneCaseProducts,
  keychains: keychainProducts,
  loading: false,
  loaded: false,
  reload: async () => {},
});

export function AccessoriesProvider({ children }: { children: ReactNode }) {
  const [phoneCases, setPhoneCases] = useState<AccessoryItem[]>(phoneCaseProducts);
  const [keychains, setKeychains] = useState<AccessoryItem[]>(keychainProducts);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const docs = await getAllAccessories();
      if (docs.length > 0) {
        setPhoneCases(docs.filter((d) => d.kind === 'phone-case') as AccessoryItem[]);
        setKeychains(docs.filter((d) => d.kind === 'keychain') as AccessoryItem[]);
        setLoaded(true);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return (
    <AccessoriesContext.Provider value={{ phoneCases, keychains, loading, loaded, reload }}>
      {children}
    </AccessoriesContext.Provider>
  );
}

export function useAccessories() {
  return useContext(AccessoriesContext);
}
