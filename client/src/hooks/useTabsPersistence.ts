import { useEffect, useRef } from 'react';
import { useProjectStore } from '@/lib/store';

const TABS_STORAGE_KEY = 'ai-code-assistant-tabs';

interface TabsState {
  openTabs: string[];
  activeFileId: string | null;
}

interface StoredTabs {
  [projectId: string]: TabsState;
}

export function useTabsPersistence() {
  const { projectId, openTabs, activeFileId, setOpenTabs, selectFile } = useProjectStore();
  const isInitializedRef = useRef(false);
  const previousProjectIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!projectId) return;

    if (previousProjectIdRef.current && previousProjectIdRef.current !== projectId) {
      const stored = localStorage.getItem(TABS_STORAGE_KEY);
      const allTabs: StoredTabs = stored ? JSON.parse(stored) : {};
      
      allTabs[previousProjectIdRef.current] = {
        openTabs,
        activeFileId
      };
      
      localStorage.setItem(TABS_STORAGE_KEY, JSON.stringify(allTabs));
    }

    previousProjectIdRef.current = projectId;

    if (!isInitializedRef.current) {
      const stored = localStorage.getItem(TABS_STORAGE_KEY);
      if (stored) {
        const allTabs: StoredTabs = JSON.parse(stored);
        const projectTabs = allTabs[projectId];
        
        if (projectTabs && projectTabs.openTabs.length > 0) {
          setOpenTabs(projectTabs.openTabs);
          if (projectTabs.activeFileId) {
            selectFile(projectTabs.activeFileId);
          }
        }
      }
      isInitializedRef.current = true;
    }
  }, [projectId, openTabs, activeFileId, setOpenTabs, selectFile]);

  useEffect(() => {
    if (!projectId || !isInitializedRef.current) return;

    const stored = localStorage.getItem(TABS_STORAGE_KEY);
    const allTabs: StoredTabs = stored ? JSON.parse(stored) : {};
    
    allTabs[projectId] = {
      openTabs,
      activeFileId
    };
    
    localStorage.setItem(TABS_STORAGE_KEY, JSON.stringify(allTabs));
  }, [projectId, openTabs, activeFileId]);

  useEffect(() => {
    return () => {
      if (projectId && isInitializedRef.current) {
        const stored = localStorage.getItem(TABS_STORAGE_KEY);
        const allTabs: StoredTabs = stored ? JSON.parse(stored) : {};
        
        allTabs[projectId] = {
          openTabs: useProjectStore.getState().openTabs,
          activeFileId: useProjectStore.getState().activeFileId
        };
        
        localStorage.setItem(TABS_STORAGE_KEY, JSON.stringify(allTabs));
      }
    };
  }, [projectId]);
}
