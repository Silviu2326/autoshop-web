import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../utils/api'
import { useDebounce } from '../hooks/useDebounce'
import { Pagination } from '../components/Pagination'
import { Plus, Search, Package, AlertTriangle, ArrowUpDown, Trash2, Pencil, Loader2, TrendingDown, AlertCircle, Warehouse } from 'lucide-react'

interface InventoryItem {
  id: string
  sku: string | null
  name: string
  description: string | null
  category: string | null
  brand: string | null
  supplier: string | null
  partNumber: string | null
  location: string | null
  quantityOnHand: string
  reorderPoint: string
  reorderQuantity: string
  unitCost: string
  unitPrice: string
  isActive: boolean
}

export function InventoryPage() {
  const [search, setSearch] = useState('')
  const [offset, setOffset] = useState(0)
  const [limit, setLimit] = useState(20)
  const [showCreate, setShowCreate] = useState(false)
  const [showEdit, setShowEdit] = useState<InventoryItem | null>(null)
  const [showMovement, setShowMovement] = useState<string | null>(null)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null)
  const [categoryFilter, setCategoryFilter] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [createForm, setCreateForm] = useState({
    sku: '', name: '', description: '', category: '', brand: '', supplier: '',
    partNumber: '', location: '', quantityOnHand: 0, reorderPoint: 5, reorderQuantity: 10,
    unitCost: 0, unitPrice: 0,
  })
  const [movementForm, setMovementForm] = useState({ type: 'in' as 'in' | 'out' | 'adjustment', quantity: 1, reason: '' })

  const queryClient = useQueryClient()

  const debouncedSearch = useDebounce(search, 400)

  const { data, isLoading } = useQuery({
    queryKey: ['inventory', debouncedSearch, categoryFilter, offset, limit],
    queryFn: async () => {
      const params = new URLSearchParams()
      if (debouncedSearch) params.append('q', debouncedSearch)
      if (categoryFilter) params.append('category', categoryFilter)
      params.append('offset', String(offset))
      params.append('limit', String(limit))
      const res = await api.get(`/search/inventory?${params.toString()}`)
      return res.data
    },
  })

  const { data: categories } = useQuery({
    queryKey: ['inventory-categories'],
    queryFn: async () => {
      const res = await api.get('/inventory/categories')
      return res.data
    },
  })

  const createMutation = useMutation({
    mutationFn: async (body: any) => {
      const res = await api.post('/inventory', body)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
      setShowCreate(false)
      resetForm()
      setError(null)
    },
    onError: (err: any) => setError(err.response?.data?.error || 'Error al crear producto'),
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, body }: { id: string; body: any }) => {
      const res = await api.patch(`/inventory/${id}`, body)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
      setShowEdit(null)
      resetForm()
      setError(null)
    },
    onError: (err: any) => setError(err.response?.data?.error || 'Error al actualizar producto'),
  })

  const movementMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await api.post(`/inventory/${id}/movement`, data)
      return res.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
      setShowMovement(null)
    },
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/inventory/${id}`)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inventory'] })
      setShowDeleteConfirm(null)
    },
  })

  const items: InventoryItem[] = data?.data || []
  const meta = data?.meta || { total: 0, limit, offset }
  const allCategories = Array.from(new Set(items.map((i) => i.category).filter(Boolean)))

  const lowStockItems = items.filter((i) => Number(i.quantityOnHand) <= Number(i.reorderPoint) && Number(i.quantityOnHand) > 0)
  const outOfStockItems = items.filter((i) => Number(i.quantityOnHand) === 0)
  const inventoryValue = items.reduce((sum, i) => sum + Number(i.quantityOnHand) * Number(i.unitCost), 0)

  const resetForm = () => {
    setCreateForm({
      sku: '', name: '', description: '', category: '', brand: '', supplier: '',
      partNumber: '', location: '', quantityOnHand: 0, reorderPoint: 5, reorderQuantity: 10,
      unitCost: 0, unitPrice: 0,
    })
  }

  const openEdit = (item: InventoryItem) => {
    setShowEdit(item)
    setCreateForm({
      sku: item.sku || '', name: item.name, description: item.description || '', category: item.category || '',
      brand: item.brand || '', supplier: item.supplier || '', partNumber: item.partNumber || '',
      location: item.location || '', quantityOnHand: Number(item.quantityOnHand), reorderPoint: Number(item.reorderPoint),
      reorderQuantity: Number(item.reorderQuantity), unitCost: Number(item.unitCost), unitPrice: Number(item.unitPrice),
    })
    setShowCreate(true)
  }

  const handleSave = () => {
    if (!createForm.name) {
      setError('El nombre es obligatorio')
      return
    }
    const payload = { ...createForm }
    if (showEdit) {
      updateMutation.mutate({ id: showEdit.id, body: payload })
    } else {
      createMutation.mutate(payload)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-h-md font-display text-white">Inventario</h1>
          <p className="text-sm text-sentry-on-dark-muted mt-1">Gestiona repuestos y stock del taller</p>
        </div>
        <button onClick={() => { setShowEdit(null); resetForm(); setShowCreate(true); setError(null) }} className="btn-primary">
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Producto
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="card p-4">
          <div className="text-2xl font-bold text-white">{items.length}</div>
          <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Productos</div>
        </div>
        <div className="card p-4">
          <div className="text-2xl font-bold text-sentry-pink">{lowStockItems.length}</div>
          <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Stock Bajo</div>
        </div>
        <div className="card p-4">
          <div className="text-2xl font-bold text-sentry-lime">${inventoryValue.toFixed(0)}</div>
          <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Valor Inventario</div>
        </div>
        <div className="card p-4">
          <div className="text-2xl font-bold text-sentry-violet">{outOfStockItems.length}</div>
          <div className="text-xs text-sentry-on-dark-muted uppercase tracking-button">Sin Stock</div>
        </div>
      </div>

      {/* Low stock alerts */}
      {lowStockItems.length > 0 && (
        <div className="card p-4 border border-sentry-pink/30 bg-sentry-pink/5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-5 w-5 text-sentry-pink" />
            <h3 className="text-sm font-bold text-sentry-pink uppercase tracking-button">Alertas de Stock Bajo</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {lowStockItems.slice(0, 6).map((item) => (
              <div key={item.id} className="flex items-center gap-2 p-2 rounded bg-sentry-night border border-sentry-hairline-violet">
                <TrendingDown className="h-4 w-4 text-sentry-pink shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm text-white truncate">{item.name}</div>
                  <div className="text-xs text-sentry-pink">{item.quantityOnHand} unidades (min: {item.reorderPoint})</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-sentry-on-dark-muted" />
          <input
            type="text"
            placeholder="Buscar por nombre, SKU, número de parte, proveedor..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setOffset(0); }}
            className="input-field pl-10"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => { setCategoryFilter(e.target.value); setOffset(0); }}
          className="input-field max-w-[200px]"
        >
          <option value="">Todas las categorías</option>
          {allCategories.map((c) => (
            <option key={c} value={c || ''}>{c}</option>
          ))}
        </select>
      </div>

      {/* Inventory table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-sentry-hairline-violet">
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Producto</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">SKU / Part #</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Categoría</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Stock</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Proveedor</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Costo</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Precio</th>
                <th className="text-left text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted px-4 py-3">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <Loader2 className="h-6 w-6 animate-spin text-sentry-violet" />
                      <span className="text-sm text-sentry-on-dark-muted">Cargando inventario...</span>
                    </div>
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-12">
                    <div className="flex flex-col items-center gap-3">
                      <Warehouse className="h-10 w-10 text-sentry-on-dark-muted/40" />
                      <p className="text-sm text-sentry-on-dark-muted">No hay productos</p>
                      <button onClick={() => setShowCreate(true)} className="text-sm text-sentry-lime hover:underline">
                        Agregar primer producto
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                items.map((item) => {
                  const isLow = Number(item.quantityOnHand) <= Number(item.reorderPoint) && Number(item.quantityOnHand) > 0
                  const isOut = Number(item.quantityOnHand) === 0
                  return (
                    <tr key={item.id} className="table-row-dark">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4 text-sentry-on-dark-muted shrink-0" />
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-white truncate">{item.name}</div>
                            <div className="text-xs text-sentry-on-dark-muted">{item.brand || '-'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-sentry-on-dark-muted">
                        <div>{item.sku || '-'}</div>
                        <div className="text-xs">{item.partNumber || '-'}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="pill-dark">{item.category || 'General'}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className={`text-sm font-medium ${isOut ? 'text-sentry-pink' : isLow ? 'text-sentry-pink' : 'text-white'}`}>
                          {item.quantityOnHand}
                          {isLow && <AlertTriangle className="inline h-3 w-3 ml-1" />}
                          {isOut && <AlertCircle className="inline h-3 w-3 ml-1" />}
                        </div>
                        <div className="text-xs text-sentry-on-dark-muted">{item.location || '-'}</div>
                      </td>
                      <td className="px-4 py-3 text-sm text-sentry-on-dark-muted">{item.supplier || '-'}</td>
                      <td className="px-4 py-3 text-sm text-sentry-on-dark-muted">${item.unitCost}</td>
                      <td className="px-4 py-3 text-sm text-sentry-on-dark-muted">${item.unitPrice}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <button onClick={() => setShowMovement(item.id)} className="p-1.5 rounded hover:bg-sentry-violet-deep text-sentry-lime" title="Movimiento">
                            <ArrowUpDown className="h-4 w-4" />
                          </button>
                          <button onClick={() => openEdit(item)} className="p-1.5 rounded hover:bg-sentry-violet-deep text-sentry-violet" title="Editar">
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button onClick={() => setShowDeleteConfirm(item.id)} className="p-1.5 rounded hover:bg-sentry-violet-deep text-sentry-pink" title="Eliminar">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
        <Pagination total={meta.total} limit={limit} offset={offset} onPageChange={setOffset} onLimitChange={setLimit} />
      </div>

      {/* Create/Edit modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="card max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-h-sm font-display text-white mb-4">{showEdit ? 'Editar Producto' : 'Nuevo Producto'}</h2>
            {error && (
              <div className="mb-4 p-3 rounded-lg bg-sentry-pink/10 border border-sentry-pink/30 text-sentry-pink text-sm flex items-center gap-2">
                <AlertCircle className="h-4 w-4" />
                {error}
              </div>
            )}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Nombre *</label>
                  <input type="text" value={createForm.name} onChange={(e) => setCreateForm({ ...createForm, name: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">SKU</label>
                  <input type="text" value={createForm.sku} onChange={(e) => setCreateForm({ ...createForm, sku: e.target.value })} className="input-field" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Categoría</label>
                  <input type="text" value={createForm.category} onChange={(e) => setCreateForm({ ...createForm, category: e.target.value })} className="input-field" list="categories" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Marca</label>
                  <input type="text" value={createForm.brand} onChange={(e) => setCreateForm({ ...createForm, brand: e.target.value })} className="input-field" />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Stock</label>
                  <input type="number" value={createForm.quantityOnHand} onChange={(e) => setCreateForm({ ...createForm, quantityOnHand: Number(e.target.value) })} className="input-field" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Punto Reorden</label>
                  <input type="number" value={createForm.reorderPoint} onChange={(e) => setCreateForm({ ...createForm, reorderPoint: Number(e.target.value) })} className="input-field" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Reordenar</label>
                  <input type="number" value={createForm.reorderQuantity} onChange={(e) => setCreateForm({ ...createForm, reorderQuantity: Number(e.target.value) })} className="input-field" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Costo Unitario</label>
                  <input type="number" step="0.01" value={createForm.unitCost} onChange={(e) => setCreateForm({ ...createForm, unitCost: Number(e.target.value) })} className="input-field" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Precio Venta</label>
                  <input type="number" step="0.01" value={createForm.unitPrice} onChange={(e) => setCreateForm({ ...createForm, unitPrice: Number(e.target.value) })} className="input-field" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Proveedor</label>
                  <input type="text" value={createForm.supplier} onChange={(e) => setCreateForm({ ...createForm, supplier: e.target.value })} className="input-field" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Número de Parte</label>
                  <input type="text" value={createForm.partNumber} onChange={(e) => setCreateForm({ ...createForm, partNumber: e.target.value })} className="input-field" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Ubicación</label>
                <input type="text" value={createForm.location} onChange={(e) => setCreateForm({ ...createForm, location: e.target.value })} className="input-field" placeholder="Ej: Estante A3" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Descripción</label>
                <textarea value={createForm.description} onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })} className="input-field min-h-[60px]" placeholder="Descripción del producto..." />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => { setShowCreate(false); setShowEdit(null); setError(null) }} className="btn-ghost">Cancelar</button>
              <button onClick={handleSave} className="btn-primary">{showEdit ? 'Guardar Cambios' : 'Crear Producto'}</button>
            </div>
          </div>
        </div>
      )}

      {/* Movement modal */}
      {showMovement && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="card max-w-md w-full p-6">
            <h2 className="text-h-sm font-display text-white mb-4">Movimiento de Stock</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Tipo</label>
                <select value={movementForm.type} onChange={(e) => setMovementForm({ ...movementForm, type: e.target.value as any })} className="input-field">
                  <option value="in">Entrada</option>
                  <option value="out">Salida</option>
                  <option value="adjustment">Ajuste</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Cantidad</label>
                <input type="number" value={movementForm.quantity} onChange={(e) => setMovementForm({ ...movementForm, quantity: Number(e.target.value) })} className="input-field" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-button text-sentry-on-dark-muted mb-1">Razón</label>
                <textarea value={movementForm.reason} onChange={(e) => setMovementForm({ ...movementForm, reason: e.target.value })} className="input-field min-h-[60px]" placeholder="Razón del movimiento..." />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowMovement(null)} className="btn-ghost">Cancelar</button>
              <button onClick={() => movementMutation.mutate({ id: showMovement, data: movementForm })} className="btn-primary">Registrar</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete confirmation */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="card max-w-sm w-full p-6">
            <h2 className="text-h-sm font-display text-white mb-2">¿Eliminar producto?</h2>
            <p className="text-sm text-sentry-on-dark-muted mb-6">Esta acción no se puede deshacer. El producto se eliminará permanentemente del inventario.</p>
            <div className="flex justify-end gap-3">
              <button onClick={() => setShowDeleteConfirm(null)} className="btn-ghost">Cancelar</button>
              <button onClick={() => deleteMutation.mutate(showDeleteConfirm)} className="px-4 py-2 rounded-md bg-sentry-pink text-white text-sm font-medium hover:bg-sentry-pink/80">Eliminar</button>
            </div>
          </div>
        </div>
      )}

      <datalist id="categories">
        {(categories?.categories || []).map((c: string) => (
          <option key={c} value={c} />
        ))}
      </datalist>
    </div>
  )
}
