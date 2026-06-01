import { useState } from 'react'
import { Upload, X, Loader2 } from 'lucide-react'

interface FileUploadProps {
  onUpload: (url: string) => void
  accept?: string
  maxSize?: number // in MB
}

export function FileUpload({ onUpload, accept = 'image/*', maxSize = 5 }: FileUploadProps) {
  const [dragging, setDragging] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const handleFile = (file: File) => {
    if (file.size > maxSize * 1024 * 1024) {
      alert(`El archivo debe ser menor a ${maxSize}MB`)
      return
    }

    setLoading(true)
    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      setPreview(result)
      setLoading(false)
      // For now, return the base64 data URL as the "url"
      // In production, this would upload to S3/MinIO and return a real URL
      onUpload(result)
    }
    reader.readAsDataURL(file)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const file = e.dataTransfer.files[0]
    if (file) handleFile(file)
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  return (
    <div
      className={`border-2 border-dashed rounded-lg p-4 transition-colors ${
        dragging
          ? 'border-sentry-lime bg-sentry-lime/10'
          : 'border-sentry-hairline-violet hover:border-sentry-violet'
      }`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      {preview ? (
        <div className="relative">
          <img src={preview} alt="Preview" className="w-full h-32 object-cover rounded" />
          <button
            onClick={() => { setPreview(null); onUpload('') }}
            className="absolute top-2 right-2 p-1 bg-sentry-night rounded-full text-white hover:bg-sentry-pink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : (
        <label className="flex flex-col items-center cursor-pointer">
          {loading ? (
            <Loader2 className="h-8 w-8 animate-spin text-sentry-violet" />
          ) : (
            <Upload className="h-8 w-8 text-sentry-on-dark-muted" />
          )}
          <span className="mt-2 text-sm text-sentry-on-dark-muted">
            Arrastra una foto o haz clic para subir
          </span>
          <span className="text-xs text-sentry-on-dark-faint">
            Máximo {maxSize}MB
          </span>
          <input
            type="file"
            accept={accept}
            className="hidden"
            onChange={handleChange}
          />
        </label>
      )}
    </div>
  )
}
