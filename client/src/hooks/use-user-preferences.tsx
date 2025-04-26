import { createContext, useContext, ReactNode } from 'react';
import { useLocalStorage } from './use-local-storage';

// Types for user preferences
interface UserPreferences {
  theme: 'light' | 'dark' | 'system';
  sidebarCollapsed: boolean; 
  recentWebsites: number[];
  lastUsedFilters: Record<string, any>;
  dashboardLayout: string;
  dismissedNotifications: string[];
}

// Default preferences
const defaultPreferences: UserPreferences = {
  theme: 'system',
  sidebarCollapsed: false,
  recentWebsites: [],
  lastUsedFilters: {},
  dashboardLayout: 'default',
  dismissedNotifications: []
};

// Create context
type UserPreferencesContextType = {
  preferences: UserPreferences;
  setPreference: <K extends keyof UserPreferences>(
    key: K,
    value: UserPreferences[K]
  ) => void;
  resetPreferences: () => void;
};

const UserPreferencesContext = createContext<UserPreferencesContextType | null>(null);

// Provider component
export function UserPreferencesProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useLocalStorage<UserPreferences>(
    'geopt-user-preferences',
    defaultPreferences
  );

  const setPreference = <K extends keyof UserPreferences>(
    key: K,
    value: UserPreferences[K]
  ) => {
    setPreferences(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const resetPreferences = () => {
    setPreferences(defaultPreferences);
  };

  return (
    <UserPreferencesContext.Provider
      value={{
        preferences,
        setPreference,
        resetPreferences,
      }}
    >
      {children}
    </UserPreferencesContext.Provider>
  );
}

// Hook for using the context
export function useUserPreferences() {
  const context = useContext(UserPreferencesContext);
  if (!context) {
    throw new Error('useUserPreferences must be used within a UserPreferencesProvider');
  }
  return context;
}

// Helper hooks for specific preferences
export function useTheme() {
  const { preferences, setPreference } = useUserPreferences();
  return {
    theme: preferences.theme,
    setTheme: (theme: 'light' | 'dark' | 'system') => setPreference('theme', theme),
  };
}

export function useSidebarState() {
  const { preferences, setPreference } = useUserPreferences();
  return {
    collapsed: preferences.sidebarCollapsed,
    setCollapsed: (collapsed: boolean) => setPreference('sidebarCollapsed', collapsed),
    toggle: () => setPreference('sidebarCollapsed', !preferences.sidebarCollapsed),
  };
}

export function useRecentWebsites() {
  const { preferences, setPreference } = useUserPreferences();
  
  const addRecentWebsite = (websiteId: number) => {
    const current = preferences.recentWebsites;
    const updated = [
      websiteId,
      ...current.filter(id => id !== websiteId),
    ].slice(0, 5); // Keep only the 5 most recent
    
    setPreference('recentWebsites', updated);
  };
  
  return {
    recentWebsites: preferences.recentWebsites,
    addRecentWebsite,
    clearRecentWebsites: () => setPreference('recentWebsites', []),
  };
}

export function useLastUsedFilters() {
  const { preferences, setPreference } = useUserPreferences();
  
  const setFilters = (page: string, filters: any) => {
    setPreference('lastUsedFilters', {
      ...preferences.lastUsedFilters,
      [page]: filters,
    });
  };
  
  const getFilters = (page: string) => {
    return preferences.lastUsedFilters[page] || {};
  };
  
  return {
    setFilters,
    getFilters,
  };
}

export function useDismissedNotifications() {
  const { preferences, setPreference } = useUserPreferences();
  
  const dismissNotification = (notificationId: string) => {
    setPreference('dismissedNotifications', [
      ...preferences.dismissedNotifications,
      notificationId,
    ]);
  };
  
  const hasBeenDismissed = (notificationId: string) => {
    return preferences.dismissedNotifications.includes(notificationId);
  };
  
  return {
    dismissedNotifications: preferences.dismissedNotifications,
    dismissNotification,
    hasBeenDismissed,
  };
}