import { useCallback, useEffect, useRef, useState } from 'react';

/** Loads when the screen opens or `key` changes. An answer that arrives late, after a newer request, is ignored. */
export function useLoad(load, key) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  const last = useRef(0);
  const run = useRef(load);
  run.current = load;
  const reload = useCallback(async () => {
    const mine = (last.current += 1);
    setState((old) => ({ ...old, loading: true, error: '' }));
    try {
      const data = await run.current();
      if (mine === last.current) setState({ data, loading: false, error: '' });
    } catch (err) {
      if (mine === last.current) setState((old) => ({ ...old, loading: false, error: err?.message || 'הטעינה נכשלה' }));
    }
  }, []);
  useEffect(() => { reload(); return () => { last.current += 1; }; }, [key, reload]);
  return { ...state, reload };
}
