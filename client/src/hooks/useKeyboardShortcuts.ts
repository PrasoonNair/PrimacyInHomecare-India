import { useEffect } from 'react';
import { useLocation } from 'wouter';
import { useToast } from './use-toast';

interface ShortcutConfig {
  key: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  handler: () => void;
  description: string;
}

export const useKeyboardShortcuts = () => {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  
  const shortcuts: ShortcutConfig[] = [
    // Navigation shortcuts
    {
      key: 'n',
      altKey: true,
      handler: () => navigate('/create-assessment'),
      description: 'New assessment'
    },
    {
      key: 'd',
      altKey: true,
      handler: () => navigate('/dashboard'),
      description: 'Go to dashboard'
    },
    {
      key: 'c',
      altKey: true,
      handler: () => navigate('/client-management'),
      description: 'Client management'
    },
    {
      key: 'r',
      altKey: true,
      handler: () => navigate('/referrals'),
      description: 'View referrals'
    },
    {
      key: 'v',
      altKey: true,
      handler: () => navigate('/visit-management'),
      description: 'Visit management'
    },
    {
      key: 's',
      altKey: true,
      handler: () => navigate('/shift-calendar'),
      description: 'Shift calendar'
    },
    {
      key: 'a',
      altKey: true,
      handler: () => navigate('/care-worker-allocation'),
      description: 'Staff allocation'
    },
    {
      key: 't',
      altKey: true,
      handler: () => navigate('/task-management'),
      description: 'Task management'
    },
    {
      key: 'b',
      altKey: true,
      handler: () => navigate('/billing-invoicing'),
      description: 'Billing & invoicing'
    },
    {
      key: 'e',
      altKey: true,
      handler: () => navigate('/emergency-management'),
      description: 'Emergency management'
    },
    {
      key: 'q',
      altKey: true,
      handler: () => navigate('/compliance-qa'),
      description: 'Compliance & QA'
    },
    {
      key: 'p',
      altKey: true,
      handler: () => navigate('/reports'),
      description: 'Reports'
    },
    {
      key: 'm',
      altKey: true,
      handler: () => navigate('/communication-features'),
      description: 'Messages'
    },
    {
      key: 'o',
      altKey: true,
      handler: () => navigate('/document-management'),
      description: 'Documents'
    },
    
    // Quick actions with Ctrl
    {
      key: 's',
      ctrlKey: true,
      handler: () => {
        // Trigger save action if there's a form on the page
        const saveButton = document.querySelector('[data-testid*="save"]') as HTMLButtonElement;
        if (saveButton) {
          saveButton.click();
          toast({
            title: "Saved",
            description: "Changes saved successfully",
          });
        }
      },
      description: 'Save current form'
    },
    {
      key: 'f',
      ctrlKey: true,
      handler: () => {
        // Focus on search input if available
        const searchInput = document.querySelector('[data-testid*="search"]') as HTMLInputElement;
        if (searchInput) {
          searchInput.focus();
        }
        return false; // Prevent browser search
      },
      description: 'Focus search'
    },
    
    // Help shortcut
    {
      key: 'h',
      altKey: true,
      handler: () => {
        const shortcutList = shortcuts.map(s => {
          const keys = [];
          if (s.ctrlKey) keys.push('Ctrl');
          if (s.altKey) keys.push('Alt');
          if (s.shiftKey) keys.push('Shift');
          keys.push(s.key.toUpperCase());
          return `${keys.join('+')} - ${s.description}`;
        }).join('\n');
        
        toast({
          title: "Keyboard Shortcuts",
          description: shortcutList,
          duration: 10000
        });
      },
      description: 'Show help'
    }
  ];
  
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when typing in inputs
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || 
          target.tagName === 'TEXTAREA' || 
          target.contentEditable === 'true') {
        // Allow Ctrl+S even in inputs
        if (!(e.ctrlKey && e.key === 's')) {
          return;
        }
      }
      
      const matchingShortcut = shortcuts.find(shortcut => 
        shortcut.key === e.key.toLowerCase() &&
        !!shortcut.ctrlKey === e.ctrlKey &&
        !!shortcut.altKey === e.altKey &&
        !!shortcut.shiftKey === e.shiftKey
      );
      
      if (matchingShortcut) {
        e.preventDefault();
        matchingShortcut.handler();
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    
    // Show notification on first load
    const hasShownShortcuts = localStorage.getItem('shortcuts-shown');
    if (!hasShownShortcuts) {
      setTimeout(() => {
        toast({
          title: "Keyboard Shortcuts Enabled",
          description: "Press Alt+H to view all shortcuts",
          duration: 5000
        });
        localStorage.setItem('shortcuts-shown', 'true');
      }, 1000);
    }
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [navigate, shortcuts, toast]);
};

// Export shortcuts list for documentation
export const getShortcutsList = () => {
  return [
    { keys: 'Alt+N', description: 'New assessment' },
    { keys: 'Alt+D', description: 'Dashboard' },
    { keys: 'Alt+C', description: 'Client management' },
    { keys: 'Alt+R', description: 'Referrals' },
    { keys: 'Alt+V', description: 'Visit management' },
    { keys: 'Alt+S', description: 'Shift calendar' },
    { keys: 'Alt+A', description: 'Staff allocation' },
    { keys: 'Alt+T', description: 'Task management' },
    { keys: 'Alt+B', description: 'Billing' },
    { keys: 'Alt+E', description: 'Emergency' },
    { keys: 'Alt+Q', description: 'Compliance & QA' },
    { keys: 'Alt+P', description: 'Reports' },
    { keys: 'Alt+M', description: 'Messages' },
    { keys: 'Alt+O', description: 'Documents' },
    { keys: 'Alt+H', description: 'Help' },
    { keys: 'Ctrl+S', description: 'Save' },
    { keys: 'Ctrl+F', description: 'Search' },
  ];
};