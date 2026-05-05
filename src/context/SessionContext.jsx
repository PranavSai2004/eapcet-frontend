import { createContext, useContext, useMemo } from 'react';

import { getOrCreateInstanceId } from '../utils/instanceId.js';
import { getSessionId } from '../utils/storage.js';

const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  const value = useMemo(() => {
    return {
      instanceId: getOrCreateInstanceId(),
      sessionId: getSessionId()
    };
  }, []);

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSessionContext() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('SessionProvider missing');
  return ctx;
}
