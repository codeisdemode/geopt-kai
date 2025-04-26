import React, { createContext, useContext, ReactNode, useEffect } from 'react';
import { useLocalStorage } from './use-local-storage';
import { LanguageCode } from '@/components/i18n/language-selector';

// Types for different user preferences
export type ThemePreference = 'light' | 'dark' | 'system';
export type LayoutPreference = 'default' | 'compact' | 'comfortable';
export type ViewMode = 'grid' | 'list';
export type DashboardLayout = 'cards' | 'tables' | 'mixed';

// Types for notification preferences
export interface NotificationSettings {
  email: boolean;
  push: boolean;
  inApp: boolean;
  weeklyReport: boolean;
  criticalAlerts: boolean;
  tips: boolean;
  productUpdates: boolean;
}

export interface DismissedNotification {
  id: string;
  timestamp: number;
}

// Main user preferences interface
export interface UserPreferences {
  theme: ThemePreference;
  language: LanguageCode;
  layout: LayoutPreference;
  dashboardLayout: DashboardLayout;
  defaultViewMode: ViewMode;
  expandedSections: string[];
  collapsedSections: string[];
  sidebarCollapsed: boolean;
  analyticsAutoRefresh: boolean;
  notifications: NotificationSettings;
  itemsPerPage: number;
  lastVisitedPages: string[];
  lastSearch: string | null;
  dismissedTips: string[];
  showWelcomeBanner: boolean;
}

// Default preferences
const defaultPreferences: UserPreferences = {
  theme: 'system',
  language: 'en',
  layout: 'default',
  dashboardLayout: 'cards',
  defaultViewMode: 'grid',
  expandedSections: [],
  collapsedSections: [],
  sidebarCollapsed: false,
  analyticsAutoRefresh: true,
  notifications: {
    email: true,
    push: true,
    inApp: true,
    weeklyReport: true,
    criticalAlerts: true,
    tips: true,
    productUpdates: true
  },
  itemsPerPage: 20,
  lastVisitedPages: [],
  lastSearch: null,
  dismissedTips: [],
  showWelcomeBanner: true
};

// Context for user preferences
interface UserPreferencesContextValue {
  preferences: UserPreferences;
  updatePreferences: (
    update: Partial<UserPreferences> | ((current: UserPreferences) => Partial<UserPreferences>)
  ) => void;
  updateNotificationSettings: (settings: Partial<NotificationSettings>) => void;
  resetPreferences: () => void;
  dismissTip: (tipId: string) => void;
  dismissedNotifications: DismissedNotification[];
  dismissNotification: (notificationId: string) => void;
  isDismissed: (id: string) => boolean;
  getViewMode: (pageKey: string) => ViewMode;
  setViewMode: (pageKey: string, mode: ViewMode) => void;
  toggleSectionCollapse: (sectionId: string) => void;
  isSectionCollapsed: (sectionId: string) => boolean;
}

const UserPreferencesContext = createContext<UserPreferencesContextValue | undefined>(undefined);

// Provider component
interface UserPreferencesProviderProps {
  children: ReactNode;
}

export function UserPreferencesProvider({ children }: UserPreferencesProviderProps) {
  // Store user preferences in local storage
  const [preferences, setPreferences] = useLocalStorage<UserPreferences>(
    'geopt-user-preferences',
    defaultPreferences
  );
  
  // Store dismissed notifications separately to avoid cluttering preferences
  const [dismissedNotifications, setDismissedNotifications] = useLocalStorage<DismissedNotification[]>(
    'geopt-dismissed-notifications',
    []
  );
  
  // Apply theme to document when it changes
  useEffect(() => {
    const isDark =
      preferences.theme === 'dark' ||
      (preferences.theme === 'system' &&
        window.matchMedia('(prefers-color-scheme: dark)').matches);
    
    document.documentElement.classList.toggle('dark', isDark);
  }, [preferences.theme]);
  
  // Update preferences
  const updatePreferences = (
    update: Partial<UserPreferences> | ((current: UserPreferences) => Partial<UserPreferences>)
  ) => {
    setPreferences(current => {
      const updates = typeof update === 'function' ? update(current) : update;
      return { ...current, ...updates };
    });
  };
  
  // Update notification settings
  const updateNotificationSettings = (settings: Partial<NotificationSettings>) => {
    setPreferences(current => ({
      ...current,
      notifications: {
        ...current.notifications,
        ...settings
      }
    }));
  };
  
  // Reset preferences to defaults
  const resetPreferences = () => {
    setPreferences(defaultPreferences);
  };
  
  // Dismiss a tip
  const dismissTip = (tipId: string) => {
    setPreferences(current => ({
      ...current,
      dismissedTips: [...current.dismissedTips, tipId]
    }));
  };
  
  // Dismiss a notification
  const dismissNotification = (notificationId: string) => {
    setDismissedNotifications(current => [
      ...current,
      { id: notificationId, timestamp: Date.now() }
    ]);
  };
  
  // Check if a notification is dismissed
  const isDismissed = (id: string) => {
    return dismissedNotifications.some(notification => notification.id === id);
  };
  
  // Get view mode for a specific page
  const getViewMode = (pageKey: string): ViewMode => {
    const key = `viewMode-${pageKey}`;
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : preferences.defaultViewMode;
    } catch (e) {
      return preferences.defaultViewMode;
    }
  };
  
  // Set view mode for a specific page
  const setViewMode = (pageKey: string, mode: ViewMode) => {
    const key = `viewMode-${pageKey}`;
    localStorage.setItem(key, JSON.stringify(mode));
  };
  
  // Toggle section collapse state
  const toggleSectionCollapse = (sectionId: string) => {
    setPreferences(current => {
      const isCollapsed = current.collapsedSections.includes(sectionId);
      return {
        ...current,
        collapsedSections: isCollapsed
          ? current.collapsedSections.filter(id => id !== sectionId)
          : [...current.collapsedSections, sectionId]
      };
    });
  };
  
  // Check if a section is collapsed
  const isSectionCollapsed = (sectionId: string): boolean => {
    return preferences.collapsedSections.includes(sectionId);
  };
  
  return (
    <UserPreferencesContext.Provider
      value={{
        preferences,
        updatePreferences,
        updateNotificationSettings,
        resetPreferences,
        dismissTip,
        dismissedNotifications,
        dismissNotification,
        isDismissed,
        getViewMode,
        setViewMode,
        toggleSectionCollapse,
        isSectionCollapsed
      }}
    >
      {children}
    </UserPreferencesContext.Provider>
  );
}

// Hook to use the preferences context
export function useUserPreferences() {
  const context = useContext(UserPreferencesContext);
  
  if (context === undefined) {
    throw new Error('useUserPreferences must be used within a UserPreferencesProvider');
  }
  
  return context;
}

// Specific hooks for common preferences
export function useTheme() {
  const { preferences, updatePreferences } = useUserPreferences();
  
  const setTheme = (theme: ThemePreference) => {
    updatePreferences({ theme });
  };
  
  return [preferences.theme, setTheme] as const;
}

export function useDismissedNotifications() {
  const { dismissedNotifications, dismissNotification, isDismissed } = useUserPreferences();
  
  return { dismissedNotifications, dismissNotification, isDismissed };
}

export function useCollapsibleSection(sectionId: string) {
  const { isSectionCollapsed, toggleSectionCollapse } = useUserPreferences();
  
  const isCollapsed = isSectionCollapsed(sectionId);
  const toggleCollapse = () => toggleSectionCollapse(sectionId);
  
  return [isCollapsed, toggleCollapse] as const;
}