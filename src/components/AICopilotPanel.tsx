import { useState } from 'react'
import { useAICopilot } from '../hooks/useAICopilot'
import { X, Send, Sparkles, Wrench, Car, MessageCircle, Loader2 } from 'lucide-react'

interface AICopilotPanelProps {
  isOpen: boolean
  onClose: () => void
}

const quickActions = [
  { id: 'diagnose', label: 'Diagnóstico', icon: Wrench, prompt: 'Describe los síntomas del vehículo...' },
  { id: 'description', label: 'Descripción orden', icon: Car, prompt: 'Generar descripción de orden...' },
  { id: 'maintenance', label: 'Mantenimiento', icon: Sparkles, prompt: 'Recomendar mantenimiento...' },
  { id: 'response', label: 'Respuesta cliente', icon: MessageCircle, prompt: 'Generar respuesta al cliente...' },
]

export function AICopilotPanel({ isOpen, onClose }: AICopilotPanelProps) {
  const [input, setInput] = useState('')
  const [activeMode, setActiveMode] = useState<'chat' | 'diagnose' | 'description' | 'maintenance' | 'response'>('chat')
  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([])
  const { chatMutation, diagnoseMutation, generateDescriptionMutation, recommendMaintenanceMutation, generateResponseMutation, streamResponse } = useAICopilot()

  const isLoading = chatMutation.isPending || diagnoseMutation.isPending || generateDescriptionMutation.isPending || recommendMaintenanceMutation.isPending || generateResponseMutation.isPending

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMsg = input.trim()
    setMessages((prev) => [...prev, { role: 'user', content: userMsg }])
    setInput('')

    try {
      let result: { response: string }

      switch (activeMode) {
        case 'diagnose':
          // In a real implementation, we'd need vehicleId from context
          // For now, just use chat mode with a diagnostic prompt
          result = await chatMutation.mutateAsync(`Diagnóstico asistido: ${userMsg}`)
          break
        case 'description':
          result = await chatMutation.mutateAsync(`Generar descripción de orden: ${userMsg}`)
          break
        case 'maintenance':
          result = await chatMutation.mutateAsync(`Recomendación de mantenimiento: ${userMsg}`)
          break
        case 'response':
          result = await chatMutation.mutateAsync(`Respuesta al cliente: ${userMsg}`)
          break
        default:
          result = await chatMutation.mutateAsync(userMsg)
      }

      // Stream the response for effect
      await streamResponse(result.response, 8)
      setMessages((prev) => [...prev, { role: 'assistant', content: result.response }])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Ocurrió un error. Intenta de nuevo.' },
      ])
    }
  }

  const handleQuickAction = (action: typeof quickActions[0]) => {
    setActiveMode(action.id as any)
    setInput(action.prompt)
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-[420px] bg-sentry-night border-l border-sentry-hairline-violet shadow-2xl flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-sentry-hairline-violet">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-sentry-violet-deep">
            <Sparkles className="h-5 w-5 text-sentry-lime" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">AI Copilot</h3>
            <p className="text-xs text-sentry-on-dark-muted">Asistente inteligente del taller</p>
          </div>
        </div>
        <button onClick={onClose} className="p-1.5 rounded hover:bg-sentry-violet-deep text-sentry-on-dark-muted">
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-2 px-4 py-3 overflow-x-auto border-b border-sentry-hairline-violet">
        {quickActions.map((action) => (
          <button
            key={action.id}
            onClick={() => handleQuickAction(action)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
              activeMode === action.id
                ? 'bg-sentry-violet-deep text-sentry-lime'
                : 'bg-sentry-surface-card text-sentry-on-dark-muted hover:text-white'
            }`}
          >
            <action.icon className="h-3.5 w-3.5" />
            {action.label}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
            <Sparkles className="h-10 w-10 text-sentry-violet/50" />
            <p className="text-sm text-sentry-on-dark-muted max-w-[280px]">
              Pregúntame sobre diagnósticos, mantenimiento, o redacción de órdenes. Tengo contexto de tu taller.
            </p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] rounded-xl px-3 py-2.5 text-sm ${
                msg.role === 'user'
                  ? 'bg-sentry-violet-deep text-white'
                  : 'bg-sentry-surface-card text-sentry-on-dark-muted border border-sentry-hairline-violet'
              }`}
            >
              <div className="whitespace-pre-wrap">{msg.content}</div>
            </div>
          </div>
        ))}
        {isLoading && messages.length > 0 && messages[messages.length - 1].role === 'user' && (
          <div className="flex justify-start">
            <div className="bg-sentry-surface-card border border-sentry-hairline-violet rounded-xl px-3 py-2.5">
              <Loader2 className="h-4 w-4 animate-spin text-sentry-violet" />
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="px-4 py-3 border-t border-sentry-hairline-violet">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Pregunta al AI Copilot..."
            className="input-field flex-1 text-sm"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="btn-primary px-3 py-2"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </button>
        </div>
      </form>
    </div>
  )
}
