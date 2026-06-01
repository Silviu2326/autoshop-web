import { useEffect, useState } from 'react';

interface UseDebounceOptions {
  delay?: number;
}

export function useDebounce<T>(value: T, options: number | UseDebounceOptions = {}): T {
  const delay = typeof options === 'number' ? options : (options.delay || 400);
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
