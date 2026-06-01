import { useState, useCallback } from 'react'
import { usePhotoEstimate } from '../hooks/usePhotoEstimate'
import { X, Wand2, ImagePlus } from 'lucide-react'

interface PhotoEstimateUploaderProps {
  customerId: string
  vehicleId?: string
  onComplete?: (estimateId: string) => void
}

export function PhotoEstimateUploader({ customerId, vehicleId, onComplete }: PhotoEstimateUploaderProps) {
  const [files, setFiles] = useState<File[]>([])
  const [previews, setPreviews] = useState<string[]>([])
  const [analysis, setAnalysis] = useState<any>(null)
  const [estimateId, setEstimateId] = useState<string>('')
  const { analyzePhotos, generateEstimate } = usePhotoEstimate()

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const dropped = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/'))
    setFiles(prev => [...prev, ...dropped])
    setPreviews(prev => [...prev, ...dropped.map(f => URL.createObjectURL(f))])
  }, [])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return
    const selected = Array.from(e.target.files)
    setFiles(prev => [...prev, ...selected])
    setPreviews(prev => [...prev, ...selected.map(f => URL.createObjectURL(f))])
  }

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index))
    setPreviews(prev => prev.filter((_, i) => i !== index))
  }

  const handleAnalyze = async () => {
    if (files.length === 0) return
    const result = await analyzePhotos(files, vehicleId)
    if (result) {
      setAnalysis(result.analysis)
    }
  }

  const handleGenerateEstimate = async () => {
    if (!analysis || !vehicleId) return
    const estimate = await generateEstimate({
      customerId,
      vehicleId,
      photos: previews,
      analysis,
    })
    if (estimate) {
      setEstimateId(estimate.estimate?.id || '')
      onComplete?.(estimate.estimate?.id || '')
    }
  }

  return (
    <div className="space-y-4">
      <div
        onDragOver={e => e.preventDefault()}
        onDrop={handleDrop}
        className="border-2 border-dashed border-[#6C5DD3]/30 rounded-lg p-8 text-center hover:border-[#6C5DD3]/60 transition-colors cursor-pointer"
        onClick={() => document.getElementById('photo-input')?.click()}
      >
        <ImagePlus className="w-8 h-8 text-[#6C5DD3] mx-auto mb-2" />
        <p className="text-sm text-gray-400">Arrastra fotos aquí o haz clic para seleccionar</p>
        <input
          id="photo-input"
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleFileSelect}
        />
      </div>

      {previews.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {previews.map((preview, i) => (
            <div key={i} className="relative">
              <img src={preview} alt="" className="w-full h-24 object-cover rounded-lg" />
              <button
                onClick={() => removeFile(i)}
                className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center"
              >
                <X className="w-3 h-3 text-white" />
              </button>
            </div>
          ))}
        </div>
      )}

      {files.length > 0 && !analysis && (
        <button
          onClick={handleAnalyze}
          className="w-full py-2 bg-[#6C5DD3] hover:bg-[#6C5DD3]/80 rounded-lg text-sm font-medium flex items-center justify-center gap-2"
        >
          <Wand2 className="w-4 h-4" />
          Analizar con IA
        </button>
      )}

      {analysis && (
        <div className="bg-[#1A1D29] rounded-lg p-4 space-y-3">
          <h4 className="font-medium text-sm">Resultado del análisis</h4>
          <div className="space-y-2">
            {analysis.damages?.map((damage: any, i: number) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="text-gray-300">{damage.component}</span>
                <span className={`text-xs px-2 py-0.5 rounded ${
                  damage.severity === 'high' ? 'bg-red-500/20 text-red-400' :
                  damage.severity === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-green-500/20 text-green-400'
                }`}>
                  {damage.severity}
                </span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[#2A2D3E]">
            <span className="text-sm text-gray-400">Estimado total</span>
            <span className="font-medium">${analysis.totalEstimate?.toLocaleString()}</span>
          </div>
          {vehicleId && (
            <button
              onClick={handleGenerateEstimate}
              className="w-full py-2 bg-[#6C5DD3] hover:bg-[#6C5DD3]/80 rounded-lg text-sm font-medium"
            >
              Generar presupuesto
            </button>
          )}
        </div>
      )}

      {estimateId && (
        <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-3 text-sm text-green-400">
          Presupuesto #{estimateId} generado exitosamente
        </div>
      )}
    </div>
  )
}
