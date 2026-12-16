import { useState } from 'react';
import { useToast } from './useToast';

/**
 * Runs a write call with a busy flag and toasts.
 * Resolves with the response data (or true) on success, false on failure.
 * Field errors from the API (422) are handed to onFieldErrors.
 */
export function useActionRunner(onChanged) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  const run = async (task, successMessage, onFieldErrors) => {
    setBusy(true);
    try {
      const result = await task();
      if (successMessage) toast.success(successMessage);
      await onChanged?.();
      return result?.data ?? true;
    } catch (err) {
      if (err.fieldErrors && onFieldErrors) onFieldErrors(err.fieldErrors);
      toast.error(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  return { busy, run };
}
