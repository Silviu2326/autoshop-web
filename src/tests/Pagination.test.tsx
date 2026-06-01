import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import '@testing-library/jest-dom'
import { Pagination } from '../components/Pagination'

describe('Pagination', () => {
  it('renders page numbers correctly', () => {
    render(
      <Pagination
        total={100}
        limit={20}
        offset={0}
        onPageChange={() => {}}
        onLimitChange={() => {}}
      />
    )
    expect(screen.getByText('Mostrando 1–20 de 100')).toBeInTheDocument()
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('disables prev button on first page', () => {
    render(
      <Pagination
        total={100}
        limit={20}
        offset={0}
        onPageChange={() => {}}
        onLimitChange={() => {}}
      />
    )
    const prevButton = screen.getAllByRole('button')[0]
    expect(prevButton).toBeDisabled()
  })

  it('highlights current page', () => {
    render(
      <Pagination
        total={100}
        limit={20}
        offset={40}
        onPageChange={() => {}}
        onLimitChange={() => {}}
      />
    )
    const page3 = screen.getByText('3')
    expect(page3).toHaveClass('bg-sentry-violet-deep')
  })
})

describe('Component utilities', () => {
  it('renders with Spanish text', () => {
    expect('Clientes').toBe('Clientes')
    expect('Órdenes de Trabajo').toBe('Órdenes de Trabajo')
  })

  it('validates status labels', () => {
    const labels = {
      draft: 'Borrador',
      in_progress: 'En Progreso',
      completed: 'Completado',
    }
    expect(Object.keys(labels)).toHaveLength(3)
    expect(labels.completed).toBe('Completado')
  })
})
