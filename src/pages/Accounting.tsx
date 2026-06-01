import { useState } from 'react'
import { useTaxRecords, useGenerateTaxRecord, useAccountingSummary } from '../hooks/useAccounting'
import {
  DollarSign,
  FileText,
  Download,
  TrendingUp,
  Calculator,
  Calendar,
  AlertTriangle,
  CheckCircle,
  Clock,
} from 'lucide-react'

function formatCurrency(amount: number, currency = 'USD') {
  return new Intl.NumberFormat('es', {
    style: 'currency',
    currency,
  }).format(amount)
}

function Accounting() {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [showGenerateModal, setShowGenerateModal] = useState(false)
  const [generateForm, setGenerateForm] = useState({
    periodStart: '',
    periodEnd: '',
    recordType: 'vat',
    jurisdiction: 'MX',
    taxRate: '16.00',
  })

  const { data: taxRecords, isLoading: recordsLoading } = useTaxRecords(selectedYear)
  const generateTaxRecord = useGenerateTaxRecord()

  // Default summary period: current month
  const defaultStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0]
  const defaultEnd = new Date().toISOString().split('T')[0]
  const summaryStart = startDate || defaultStart
  const summaryEnd = endDate || defaultEnd

  const { data: summary } = useAccountingSummary(summaryStart, summaryEnd)

  const handleExport = (type: string) => {
    const url = `/api/accounting/export/csv?startDate=${summaryStart}&endDate=${summaryEnd}&type=${type}`
    window.open(url, '_blank')
  }

  const handleGenerate = () => {
    if (!generateForm.periodStart || !generateForm.periodEnd) return
    generateTaxRecord.mutate(generateForm, {
      onSuccess: () => {
        setShowGenerateModal(false)
        setGenerateForm({ periodStart: '', periodEnd: '', recordType: 'vat', jurisdiction: 'MX', taxRate: '16.00' })
      },
    })
  }

  const statCards = [
    {
      title: 'Ingresos',
      value: summary ? formatCurrency(summary.revenue) : '—',
      icon: TrendingUp,
      color: 'text-sentry-lime',
      bg: 'bg-sentry-lime/10',
    },
    {
      title: 'Impuestos',
      value: summary ? formatCurrency(summary.taxCollected) : '—',
      icon: DollarSign,
      color: 'text-sentry-electric-blue',
      bg: 'bg-sentry-violet-deep/10',
    },
    {
      title: 'Mano de Obra',
      value: summary ? formatCurrency(summary.laborCost) : '—',
      icon: Clock,
      color: 'text-sentry-warning',
      bg: 'bg-sentry-warning/10',
    },
    {
      title: 'Utilidad Bruta',
      value: summary ? formatCurrency(summary.grossProfit) : '—',
      icon: Calculator,
      color: 'text-sentry-violet',
      bg: 'bg-sentry-violet/10',
    },
  ]

  return (
    <div className="p-6 bg-sentry-surface-card min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <FileText className="w-7 h-7 text-sentry-electric-blue" />
              Contabilidad
            </h1>
            <p className="text-sentry-on-dark-muted mt-1">Reportes fiscales y resumen financiero</p>
          </div>
          <button
            onClick={() => setShowGenerateModal(true)}
            className="px-4 py-2 rounded-lg bg-sentry-violet-deep hover:bg-sentry-violet-mid text-white font-medium transition-colors"
          >
            Generar Reporte Fiscal
          </button>
        </div>

        {/* Period Selector */}
        <div className="bg-sentry-night rounded-xl p-4 mb-6 flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-sentry-on-dark-muted" />
            <span className="text-sentry-on-dark">Período:</span>
          </div>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-sentry-surface-elevated border border-sentry-on-dark-faint text-white text-sm"
          />
          <span className="text-sentry-on-dark-faint">a</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-sentry-surface-elevated border border-sentry-on-dark-faint text-white text-sm"
          />
          <button
            onClick={() => { setStartDate(''); setEndDate('') }}
            className="text-sm text-sentry-on-dark-muted hover:text-white"
          >
            Restablecer
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards.map((card) => (
            <div key={card.title} className="bg-sentry-night rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 rounded-lg ${card.bg} flex items-center justify-center`}>
                  <card.icon className={`w-5 h-5 ${card.color}`} />
                </div>
              </div>
              <p className="text-sentry-on-dark-muted text-sm">{card.title}</p>
              <p className="text-2xl font-bold text-white mt-1">{card.value}</p>
            </div>
          ))}
        </div>

        {/* Gross Margin */}
        {summary && (
          <div className="bg-sentry-night rounded-xl p-5 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sentry-on-dark-muted text-sm">Margen Bruto</p>
                <p className={`text-2xl font-bold ${summary.grossMargin >= 0 ? 'text-sentry-lime' : 'text-sentry-pink'}`}>
                  {summary.grossMargin.toFixed(1)}%
                </p>
              </div>
              <div className="text-right">
                <p className="text-sentry-on-dark-muted text-sm">Facturas: {summary.invoiceCount}</p>
                <p className="text-sentry-on-dark-muted text-sm">Órdenes: {summary.workOrderCount}</p>
              </div>
            </div>
            <div className="mt-3 h-2 bg-sentry-surface-elevated rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  summary.grossMargin >= 0 ? 'bg-sentry-lime' : 'bg-sentry-pink'
                }`}
                style={{ width: `${Math.min(Math.abs(summary.grossMargin), 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Export Buttons */}
        <div className="flex gap-3 mb-6">
          <button
            onClick={() => handleExport('invoices')}
            className="px-4 py-2 rounded-lg bg-sentry-surface-elevated hover:bg-sentry-on-dark-faint text-white text-sm flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            Exportar Facturas (CSV)
          </button>
          <button
            onClick={() => handleExport('work-orders')}
            className="px-4 py-2 rounded-lg bg-sentry-surface-elevated hover:bg-sentry-on-dark-faint text-white text-sm flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            Exportar Órdenes (CSV)
          </button>
        </div>

        {/* Tax Records */}
        <div className="bg-sentry-night rounded-xl overflow-hidden">
          <div className="p-4 border-b border-sentry-hairline-violet flex items-center justify-between">
            <h2 className="text-lg font-medium text-white">Reportes Fiscales</h2>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setSelectedYear(selectedYear - 1)}
                className="p-1 rounded-lg hover:bg-sentry-surface-elevated text-sentry-on-dark-muted"
              >
                ◀
              </button>
              <span className="text-white font-medium">{selectedYear}</span>
              <button
                onClick={() => setSelectedYear(selectedYear + 1)}
                className="p-1 rounded-lg hover:bg-sentry-surface-elevated text-sentry-on-dark-muted"
              >
                ▶
              </button>
            </div>
          </div>

          {recordsLoading ? (
            <div className="p-8 text-center text-sentry-on-dark-faint">Cargando reportes...</div>
          ) : !taxRecords?.length ? (
            <div className="p-8 text-center">
              <FileText className="w-12 h-12 text-sentry-on-dark-faint mx-auto mb-3" />
              <p className="text-sentry-on-dark-faint">No hay reportes fiscales para {selectedYear}</p>
              <p className="text-sentry-on-dark-faint text-sm mt-1">Genera tu primer reporte fiscal</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-sentry-hairline-violet">
                    <th className="text-left px-4 py-3 text-sm font-medium text-sentry-on-dark-muted">Período</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-sentry-on-dark-muted">Tipo</th>
                    <th className="text-right px-4 py-3 text-sm font-medium text-sentry-on-dark-muted">Ingresos</th>
                    <th className="text-right px-4 py-3 text-sm font-medium text-sentry-on-dark-muted">Impuestos</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-sentry-on-dark-muted">Estado</th>
                    <th className="text-left px-4 py-3 text-sm font-medium text-sentry-on-dark-muted">Jurisdicción</th>
                  </tr>
                </thead>
                <tbody>
                  {taxRecords.map((record) => (
                    <tr key={record.id} className="border-b border-sentry-hairline-violet/50 hover:bg-sentry-surface-elevated/30">
                      <td className="px-4 py-3 text-white">
                        {new Date(record.periodStart).toLocaleDateString('es')} —{' '}
                        {new Date(record.periodEnd).toLocaleDateString('es')}
                      </td>
                      <td className="px-4 py-3">
                        <span className="px-2 py-1 rounded-full text-xs bg-sentry-surface-elevated text-sentry-on-dark">
                          {record.recordType.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-white">
                        {formatCurrency(Number(record.totalRevenue), record.currency)}
                      </td>
                      <td className="px-4 py-3 text-right text-white">
                        {formatCurrency(Number(record.totalTax), record.currency)}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`flex items-center gap-1 text-sm ${
                          record.status === 'filed' ? 'text-sentry-lime' :
                          record.status === 'submitted' ? 'text-sentry-electric-blue' :
                          record.status === 'approved' ? 'text-sentry-violet' :
                          'text-sentry-warning'
                        }`}>
                          {record.status === 'filed' ? <CheckCircle className="w-4 h-4" /> :
                           record.status === 'draft' ? <Clock className="w-4 h-4" /> :
                           <AlertTriangle className="w-4 h-4" />}
                          {record.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sentry-on-dark-muted">{record.jurisdiction || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Generate Modal */}
      {showGenerateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-sentry-surface-card rounded-xl max-w-md w-full">
            <div className="p-4 border-b border-sentry-hairline-violet">
              <h3 className="text-lg font-medium text-white">Generar Reporte Fiscal</h3>
            </div>
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-sentry-on-dark-muted">Inicio</label>
                  <input
                    type="date"
                    value={generateForm.periodStart}
                    onChange={(e) => setGenerateForm({ ...generateForm, periodStart: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-lg bg-sentry-night border border-sentry-hairline-violet text-white"
                  />
                </div>
                <div>
                  <label className="text-sm text-sentry-on-dark-muted">Fin</label>
                  <input
                    type="date"
                    value={generateForm.periodEnd}
                    onChange={(e) => setGenerateForm({ ...generateForm, periodEnd: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-lg bg-sentry-night border border-sentry-hairline-violet text-white"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm text-sentry-on-dark-muted">Tipo</label>
                <select
                  value={generateForm.recordType}
                  onChange={(e) => setGenerateForm({ ...generateForm, recordType: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-lg bg-sentry-night border border-sentry-hairline-violet text-white"
                >
                  <option value="vat">IVA / VAT</option>
                  <option value="income_tax">Impuesto a la Renta</option>
                  <option value="sales_summary">Resumen de Ventas</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-sentry-on-dark-muted">Jurisdicción</label>
                  <select
                    value={generateForm.jurisdiction}
                    onChange={(e) => setGenerateForm({ ...generateForm, jurisdiction: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-lg bg-sentry-night border border-sentry-hairline-violet text-white"
                  >
                    <option value="MX">México</option>
                    <option value="CO">Colombia</option>
                    <option value="CL">Chile</option>
                    <option value="AR">Argentina</option>
                    <option value="ES">España</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-sentry-on-dark-muted">Tasa (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={generateForm.taxRate}
                    onChange={(e) => setGenerateForm({ ...generateForm, taxRate: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-lg bg-sentry-night border border-sentry-hairline-violet text-white"
                  />
                </div>
              </div>
            </div>
            <div className="p-4 border-t border-sentry-hairline-violet flex gap-3">
              <button
                onClick={() => setShowGenerateModal(false)}
                className="flex-1 px-4 py-2 rounded-lg bg-sentry-surface-elevated hover:bg-sentry-on-dark-faint text-white transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleGenerate}
                disabled={generateTaxRecord.isPending || !generateForm.periodStart || !generateForm.periodEnd}
                className="flex-1 px-4 py-2 rounded-lg bg-sentry-violet-deep hover:bg-sentry-violet-mid text-white disabled:opacity-50 transition-colors"
              >
                {generateTaxRecord.isPending ? 'Generando...' : 'Generar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export { Accounting }
export default Accounting
