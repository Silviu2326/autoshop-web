import { useEffect } from 'react'
import { usePhotoEstimate } from '../hooks/usePhotoEstimate'
import { CheckCircle, DollarSign, Clock, AlertTriangle, Loader2 } from 'lucide-react'

interface PhotoEstimateResultProps {
  estimateId: string
}

export function PhotoEstimateResult({ estimateId }: PhotoEstimateResultProps) {
  const { getEstimate, approveEstimate } = usePhotoEstimate()

  useEffect(() => {
    getEstimate.mutate(estimateId)
  }, [estimateId])

  const estimate = getEstimate.data

  if (getEstimate.isPending) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-sentry-violet" />
      </div>
    )
  }

  if (!estimate) return null

  const analysis = estimate.analysis as any
  const damages = analysis?.damages || []

  const handleApprove = () => {
    approveEstimate.mutate(estimateId)
  }

  return (
    <div className="card p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-h-sm font-display text-white">Estimación Visual</h3>
        <span className="pill-dark">{estimate.status}</span>
      </div>

      {/* Photos */}
      <div className="grid grid-cols-3 gap-2">
        {estimate.photos?.map((p: any, i: number) => (
          <img key={i} src={p.url} alt="" className="w-full h-24 object-cover rounded-lg" />
        ))}
      </div>

      {/* Damages */}
      <div className="space-y-3">
        <h4 className="text-sm font-bold text-white uppercase tracking-button">Daños Detectados</h4>
        {damages.map((d: any, i: number) => (
          <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-sentry-surface-card border border-sentry-hairline-violet">
            <div className={`h-2.5 w-2.5 rounded-full mt-1.5 flex-shrink-0 ${
              d.severity === 'critical' ? 'bg-red-500' :
              d.severity === 'high' ? 'bg-orange-500' :
              d.severity === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
            }`} />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-sm text-white font-medium">{d.component}</span>
                <span className="text-xs text-sentry-on-dark-muted capitalize">{d.severity}</span>
              </div>
              <p className="text-xs text-sentry-on-dark-muted mt-1">{d.description}</p>
              <div className="flex items-center gap-4 mt-2">
                <span className="text-xs text-sentry-lime flex items-center gap-1">
                  <DollarSign className="h-3 w-3" />
                  ${d.estimatedCost}
                </span>
                {d.laborHours && (
                  <span className="text-xs text-sentry-violet flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {d.laborHours}h
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recommendations */}
      {analysis?.recommendations?.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-sm font-bold text-white uppercase tracking-button">Recomendaciones</h4>
          <ul className="space-y-1">
            {analysis.recommendations.map((r: string, i: number) => (
              <li key={i} className="text-xs text-sentry-on-dark-muted flex items-start gap-2">
                <AlertTriangle className="h-3 w-3 text-sentry-warning mt-0.5 flex-shrink-0" />
                {r}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Total */}
      <div className="flex items-center justify-between p-4 rounded-lg bg-sentry-violet-deep/30 border border-sentry-hairline-violet">
        <div>
          <p className="text-xs text-sentry-on-dark-muted">Estimación Total</p>
          <p className="text-2xl font-bold text-white">${estimate.totalEstimate}</p>
        </div>
        {estimate.status !== 'approved' && (
          <button
            onClick={handleApprove}
            disabled={approveEstimate.isPending}
            className="btn-primary"
          >
            {approveEstimate.isPending ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <CheckCircle className="h-4 w-4 mr-2" />
            )}
            Aprobar Estimación
          </button>
        )}
      </div>
    </div>
  )
}
