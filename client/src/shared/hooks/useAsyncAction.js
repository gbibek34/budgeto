import { useState } from "react";
import { getErrorMessage } from "../api/getErrorMessage";

// Runs async actions (save, delete...) while tracking a busy flag and a readable error.
export function useAsyncAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (action, fallbackMessage) => {
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (err) {
      setError(getErrorMessage(err, fallbackMessage));
    } finally {
      setBusy(false);
    }
  };

  return { busy, error, setError, run };
}
