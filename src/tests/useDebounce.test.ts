import { describe, it, expect } from 'vitest'
import { renderHook } from '@testing-library/react'
import { useDebounce } from '../hooks/useDebounce'

describe('useDebounce', () => {
  it('should return initial value immediately', () => {
    const { result } = renderHook(() => useDebounce('test', 400))
    expect(result.current).toBe('test')
  })
})
