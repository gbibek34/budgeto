import { useCallback, useState } from "react";

// Open/close state for a modal plus the data it shows.
// Data is kept on close so the content doesn't change during the exit animation.
export function useModal() {
  const [state, setState] = useState({ isOpen: false, data: null });

  const open = useCallback((data = null) => setState({ isOpen: true, data }), []);
  const close = useCallback(() => setState((prev) => ({ ...prev, isOpen: false })), []);

  return { ...state, open, close };
}
