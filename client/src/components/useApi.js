import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';

// Loads data from an API path and gives back { data, error, reload }
export default function useApi(path) {
  const [state, setState] = useState({ path: null, data: null, error: '' });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true; // ignore answers that arrive after the page changed
    api(path)
      .then((data) => active && setState({ path, data, error: '' }))
      .catch((err) => active && setState({ path, data: null, error: err.message }));
    return () => {
      active = false;
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  const current = state.path === path;
  return { data: current ? state.data : null, error: current ? state.error : '', reload };
}
