import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Runs an async loader and tracks loading/error state.
 * `loader` must return { data, meta }. Re-runs when `deps` change; call reload() manually.
 * Stale responses are ignored so fast filter changes never show old data.
 */
export function useAsync(loader, deps = []) {
  const [state, setState] = useState({ data: null, meta: null, loading: true, error: null });
  const ticket = useRef(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(loader, deps);

  const load = useCallback(async () => {
    const id = ++ticket.current;
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const { data, meta } = await run();
      if (id === ticket.current) setState({ data, meta, loading: false, error: null });
    } catch (err) {
      if (id === ticket.current) setState((s) => ({ ...s, loading: false, error: err.message }));
    }
  }, [run]);

  useEffect(() => {
    load();
  }, [load]);

  return { ...state, reload: load };
}
