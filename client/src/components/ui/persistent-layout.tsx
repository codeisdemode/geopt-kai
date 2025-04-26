import React, { useState, useEffect } from 'react';
import { useLocalStorage } from '@/hooks/use-local-storage';
import { ChevronUp, ChevronDown, LayoutGrid, LayoutList, Maximize2, Minimize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';

interface PersistentSectionProps {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  defaultCollapsed?: boolean;
  className?: string;
  contentClassName?: string;
}

export function PersistentSection({
  id,
  title,
  description,
  children,
  defaultCollapsed = false,
  className = '',
  contentClassName = '',
}: PersistentSectionProps) {
  // Use unique storage key based on section id
  const storageKey = `geopt-section-${id}`;
  const [collapsed, setCollapsed] = useLocalStorage<boolean>(storageKey, defaultCollapsed);

  return (
    <Card className={`mb-6 ${className}`}>
      <CardHeader className="pb-3">
        <div className="flex justify-between items-center">
          <div>
            <CardTitle className="text-xl">{title}</CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => setCollapsed(!collapsed)}
            className="h-8 w-8 p-0"
          >
            {collapsed ? <ChevronDown className="h-5 w-5" /> : <ChevronUp className="h-5 w-5" />}
            <span className="sr-only">{collapsed ? 'Expand' : 'Collapse'}</span>
          </Button>
        </div>
      </CardHeader>
      {!collapsed && (
        <CardContent className={contentClassName}>
          {children}
        </CardContent>
      )}
    </Card>
  );
}

interface LayoutPreference {
  view: 'grid' | 'list';
  sortBy: string;
  itemsPerPage: number;
  filters: Record<string, any>;
}

const defaultLayoutPreference: LayoutPreference = {
  view: 'grid',
  sortBy: 'newest',
  itemsPerPage: 10,
  filters: {},
};

interface PersistentViewToggleProps {
  id: string; 
  onViewChange?: (view: 'grid' | 'list') => void;
  className?: string;
}

export function PersistentViewToggle({
  id,
  onViewChange,
  className = '',
}: PersistentViewToggleProps) {
  const [layoutPreference, setLayoutPreference] = useLocalStorage<LayoutPreference>(
    `geopt-layout-${id}`,
    defaultLayoutPreference
  );

  // Update preferences and call the callback
  const setView = (view: 'grid' | 'list') => {
    setLayoutPreference({
      ...layoutPreference,
      view,
    });
    
    if (onViewChange) {
      onViewChange(view);
    }
  };

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <Button
        variant={layoutPreference.view === 'grid' ? 'default' : 'ghost'}
        size="icon"
        onClick={() => setView('grid')}
        className="h-8 w-8"
      >
        <LayoutGrid className="h-4 w-4" />
        <span className="sr-only">Grid View</span>
      </Button>
      <Button
        variant={layoutPreference.view === 'list' ? 'default' : 'ghost'}
        size="icon"
        onClick={() => setView('list')}
        className="h-8 w-8"
      >
        <LayoutList className="h-4 w-4" />
        <span className="sr-only">List View</span>
      </Button>
    </div>
  );
}

interface PersistentExpandableProps {
  id: string;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  className?: string;
  expandedClassName?: string;
  collapsedClassName?: string;
}

export function PersistentExpandable({
  id,
  children,
  defaultExpanded = false,
  className = '',
  expandedClassName = 'w-full h-full',
  collapsedClassName = '',
}: PersistentExpandableProps) {
  const [expanded, setExpanded] = useLocalStorage<boolean>(`geopt-expanded-${id}`, defaultExpanded);

  return (
    <div className={`relative transition-all duration-300 ${className} ${expanded ? expandedClassName : collapsedClassName}`}>
      <div className="absolute top-2 right-2 z-10">
        <Button
          variant="secondary"
          size="icon"
          onClick={() => setExpanded(!expanded)}
          className="h-7 w-7 rounded-full bg-white/90 hover:bg-white shadow-sm"
        >
          {expanded ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
        </Button>
      </div>
      {children}
    </div>
  );
}