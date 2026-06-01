import { useMarketing } from '../hooks/useMarketing'
import { Star, Loader2 } from 'lucide-react'

interface ReviewRequestButtonProps {
  workOrderId: string
}

export function ReviewRequestButton({ workOrderId }: ReviewRequestButtonProps) {
  const { requestReview } = useMarketing()

  return (
    <button
      onClick={() => requestReview.mutate(workOrderId)}
      disabled={requestReview.isPending}
      className="btn-ghost text-xs"
    >
      {requestReview.isPending ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" />
      ) : (
        <Star className="h-3.5 w-3.5 mr-1" />
      )}
      Solicitar Reseña
    </button>
  )
}
