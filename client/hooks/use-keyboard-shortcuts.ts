import { useEffect } from "react";

interface ShortcutConfig {
  key: string;
  ctrlKey?: boolean;
  altKey?: boolean;
  shiftKey?: boolean;
  action: () => void;
  description: string;
}

interface UseKeyboardShortcutsOptions {
  shortcuts: ShortcutConfig[];
  enabled?: boolean;
}

export function useKeyboardShortcuts({
  shortcuts,
  enabled = true,
}: UseKeyboardShortcutsOptions) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore if typing in input, textarea, or contenteditable
      const target = event.target as HTMLElement;
      const isInputField =
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable;

      // Find matching shortcut
      const shortcut = shortcuts.find((s) => {
        const keyMatch = event.key.toLowerCase() === s.key.toLowerCase();
        const ctrlMatch = s.ctrlKey ? event.ctrlKey || event.metaKey : true;
        const altMatch = s.altKey ? event.altKey : true;
        const shiftMatch = s.shiftKey ? event.shiftKey : true;

        return keyMatch && ctrlMatch && altMatch && shiftMatch;
      });

      if (shortcut && !isInputField) {
        event.preventDefault();
        shortcut.action();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [shortcuts, enabled]);
}

// Common shortcut presets
export const POS_SHORTCUTS = {
  NEW_SALE: { key: "n", ctrlKey: true, action: () => {}, description: "New sale" },
  SEARCH_PRODUCT: { key: "f", ctrlKey: true, action: () => {}, description: "Search products" },
  COMPLETE_SALE: { key: "Enter", action: () => {}, description: "Complete sale" },
  CANCEL_SALE: { key: "Escape", action: () => {}, description: "Cancel" },
};

export const NAVIGATION_SHORTCUTS = {
  GO_TO_DASHBOARD: { key: "1", altKey: true, action: () => {}, description: "Go to Dashboard" },
  GO_TO_POS: { key: "2", altKey: true, action: () => {}, description: "Go to POS" },
  GO_TO_INVENTORY: { key: "3", altKey: true, action: () => {}, description: "Go to Inventory" },
  GO_TO_SALES: { key: "4", altKey: true, action: () => {}, description: "Go to Sales" },
  GO_TO_CUSTOMERS: { key: "5", altKey: true, action: () => {}, description: "Go to Customers" },
  GO_TO_REPORTS: { key: "6", altKey: true, action: () => {}, description: "Go to Reports" },
  GO_TO_EXPENSES: { key: "7", altKey: true, action: () => {}, description: "Go to Expenses" },
  GO_TO_EMPLOYEES: { key: "8", altKey: true, action: () => {}, description: "Go to Employees" },
  LOGOUT: { key: "q", ctrlKey: true, action: () => {}, description: "Logout" },
};
