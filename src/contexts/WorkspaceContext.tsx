import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import type { Business, IntegrationHealthResponse } from '../types/api';

interface WorkspaceContextValue {
  activeBusiness: Business | null;
  businesses: Business[];
  integrations: IntegrationHealthResponse | null;
  loading: boolean;
  setActiveBusinessId: (id: string) => void;
  refreshWorkspace: () => Promise<void>;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [activeBusiness, setActiveBusiness] = useState<Business | null>(null);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [integrations, setIntegrations] = useState<IntegrationHealthResponse | null>(null);
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  const refreshWorkspace = useCallback(async () => {
    try {
      const [bizRes, healthRes] = await Promise.all([
        api.getBusiness(selectedId),
        api.getIntegrationHealth(),
      ]);
      setBusinesses(bizRes.businesses);
      setActiveBusiness(bizRes.business);
      setIntegrations(healthRes);
    } catch {
      // Errors handled gracefully per page
    } finally {
      setLoading(false);
    }
  }, [selectedId]);

  useEffect(() => {
    refreshWorkspace();
  }, [refreshWorkspace]);

  const setActiveBusinessId = (id: string) => {
    setSelectedId(id);
  };

  return (
    <WorkspaceContext.Provider
      value={{
        activeBusiness,
        businesses,
        integrations,
        loading,
        setActiveBusinessId,
        refreshWorkspace,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used within WorkspaceProvider');
  }
  return ctx;
}
