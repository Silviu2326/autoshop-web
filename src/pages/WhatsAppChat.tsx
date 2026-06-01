import { useState } from 'react'
import {
  useWhatsAppConversations,
  useWhatsAppMessages,
  useSendWhatsAppMessage,
  useMarkMessageRead,
  useWhatsAppTemplates,
  useWhatsAppSettings,
  useUpdateWhatsAppSettings,
} from '../hooks/useWhatsApp'
import {
  MessageCircle,
  Send,
  Settings,
  FileText,
  Check,
  CheckCheck,
  Clock,
  AlertTriangle,
  ChevronLeft,
  Phone,
  X,
  ToggleLeft,
  ToggleRight,
} from 'lucide-react'

function WhatsAppChat() {
  const [selectedPhone, setSelectedPhone] = useState<string | null>(null)
  const [messageText, setMessageText] = useState('')
  const [showTemplates, setShowTemplates] = useState(false)
  const [showSettings, setShowSettings] = useState(false)

  const { data: conversations, isLoading: convLoading } = useWhatsAppConversations()
  const { data: messages, isLoading: msgLoading } = useWhatsAppMessages(selectedPhone || undefined)
  const sendMessage = useSendWhatsAppMessage()
  const markRead = useMarkMessageRead()
  const { data: templates } = useWhatsAppTemplates()
  const { data: settings } = useWhatsAppSettings()
  const updateSettings = useUpdateWhatsAppSettings()

  const selectedConversation = conversations?.find(c => c.phoneNumber === selectedPhone)

  const handleSend = () => {
    if (!selectedPhone || !messageText.trim()) return
    sendMessage.mutate({
      phoneNumber: selectedPhone,
      content: messageText.trim(),
    })
    setMessageText('')
  }

  const handleTemplateSelect = (template: any) => {
    if (!selectedPhone) return
    sendMessage.mutate({
      phoneNumber: selectedPhone,
      content: template.body,
    })
    setShowTemplates(false)
  }

  const handleMarkRead = (id: string) => {
    markRead.mutate(id)
  }

  return (
    <div className="flex h-screen bg-sentry-surface-card">
      {/* Sidebar - Conversations */}
      <div className={`${selectedPhone ? 'hidden md:flex' : 'flex'} w-full md:w-80 flex-col border-r border-sentry-hairline-violet bg-sentry-surface-card`}>
        <div className="p-4 border-b border-sentry-hairline-violet flex items-center justify-between">
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <MessageCircle className="w-6 h-6 text-sentry-lime" />
            WhatsApp
          </h1>
          <button
            onClick={() => setShowSettings(true)}
            className="p-2 rounded-lg hover:bg-sentry-night text-sentry-on-dark-muted"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {convLoading ? (
            <div className="p-4 text-sentry-on-dark-faint">Cargando conversaciones...</div>
          ) : !conversations?.length ? (
            <div className="p-4 text-center">
              <MessageCircle className="w-12 h-12 text-sentry-on-dark-faint mx-auto mb-3" />
              <p className="text-sentry-on-dark-faint">No hay conversaciones aún</p>
              <p className="text-sentry-on-dark-faint text-sm mt-1">Envía un mensaje para iniciar una conversación</p>
            </div>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.phoneNumber}
                onClick={() => {
                  setSelectedPhone(conv.phoneNumber)
                  if (conv.unreadCount > 0) {
                    // Mark all unread messages as read
                    messages?.filter(m => m.direction === 'inbound' && m.status !== 'read').forEach(m => {
                      handleMarkRead(m.id)
                    })
                  }
                }}
                className={`w-full p-4 flex items-center gap-3 hover:bg-sentry-night transition-colors border-b border-sentry-hairline-violet ${
                  selectedPhone === conv.phoneNumber ? 'bg-sentry-night' : ''
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-sentry-lime/20 flex items-center justify-center">
                  <Phone className="w-5 h-5 text-sentry-lime" />
                </div>
                <div className="flex-1 text-left">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-white">{conv.customerName}</span>
                    {conv.unreadCount > 0 && (
                      <span className="bg-sentry-lime text-white text-xs px-2 py-0.5 rounded-full">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-sentry-on-dark-faint truncate">
                    {new Date(conv.lastMessageAt).toLocaleDateString('es')}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      {selectedPhone ? (
        <div className="flex-1 flex flex-col bg-sentry-canvas">
          {/* Header */}
          <div className="p-4 border-b border-sentry-hairline-violet flex items-center gap-3">
            <button
              onClick={() => setSelectedPhone(null)}
              className="md:hidden p-2 rounded-lg hover:bg-sentry-night text-sentry-on-dark-muted"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="w-10 h-10 rounded-full bg-sentry-lime/20 flex items-center justify-center">
              <Phone className="w-5 h-5 text-sentry-lime" />
            </div>
            <div className="flex-1">
              <h2 className="font-medium text-white">{selectedConversation?.customerName || selectedPhone}</h2>
              <p className="text-sm text-sentry-on-dark-faint">{selectedPhone}</p>
            </div>
            <button
              onClick={() => setShowTemplates(true)}
              className="p-2 rounded-lg hover:bg-sentry-night text-sentry-on-dark-muted"
            >
              <FileText className="w-5 h-5" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {msgLoading ? (
              <div className="text-center text-sentry-on-dark-faint">Cargando mensajes...</div>
            ) : !messages?.length ? (
              <div className="text-center text-sentry-on-dark-faint mt-8">
                <MessageCircle className="w-12 h-12 mx-auto mb-3 text-sentry-on-dark-faint" />
                <p>No hay mensajes aún</p>
                <p className="text-sm mt-1">Envía el primer mensaje</p>
              </div>
            ) : (
              [...messages].reverse().map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.direction === 'outbound' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                      msg.direction === 'outbound'
                        ? 'bg-sentry-lime/20 text-sentry-lime'
                        : 'bg-sentry-night text-sentry-on-dark'
                    }`}
                  >
                    <p>{msg.content}</p>
                    <div className="flex items-center gap-1 mt-1 justify-end">
                      <span className="text-xs text-sentry-on-dark-faint">
                        {new Date(msg.createdAt).toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {msg.direction === 'outbound' && (
                        <>
                          {msg.status === 'read' ? (
                            <CheckCheck className="w-3 h-3 text-sentry-electric-blue" />
                          ) : msg.status === 'delivered' ? (
                            <CheckCheck className="w-3 h-3 text-sentry-on-dark-faint" />
                          ) : msg.status === 'sent' ? (
                            <Check className="w-3 h-3 text-sentry-on-dark-faint" />
                          ) : (
                            <Clock className="w-3 h-3 text-sentry-on-dark-faint" />
                          )}
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Input */}
          <div className="p-4 border-t border-sentry-hairline-violet">
            <div className="flex gap-2">
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Escribe un mensaje..."
                className="flex-1 px-4 py-2 rounded-lg bg-sentry-night border border-sentry-hairline-violet text-white placeholder-gray-500 focus:outline-none focus:border-green-500"
              />
              <button
                onClick={handleSend}
                disabled={!messageText.trim() || sendMessage.isPending}
                className="px-4 py-2 rounded-lg bg-sentry-lime hover:bg-sentry-lime/80 text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="hidden md:flex flex-1 items-center justify-center bg-sentry-canvas">
          <div className="text-center">
            <MessageCircle className="w-16 h-16 text-sentry-on-dark-faint mx-auto mb-4" />
            <h2 className="text-xl font-medium text-sentry-on-dark-muted">WhatsApp Business</h2>
            <p className="text-sentry-on-dark-faint mt-2">Selecciona una conversación para comenzar</p>
            <p className="text-sentry-on-dark-faint text-sm mt-4 max-w-md">
              Envía actualizaciones de servicio, recordatorios de citas y facturas directamente a WhatsApp.
            </p>
          </div>
        </div>
      )}

      {/* Templates Modal */}
      {showTemplates && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-sentry-surface-card rounded-xl max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="p-4 border-b border-sentry-hairline-violet flex items-center justify-between">
              <h3 className="text-lg font-medium text-white">Plantillas</h3>
              <button onClick={() => setShowTemplates(false)} className="text-sentry-on-dark-muted hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-3">
              {!templates?.length ? (
                <p className="text-sentry-on-dark-faint text-center">No hay plantillas aún</p>
              ) : (
                templates.map((template) => (
                  <button
                    key={template.id}
                    onClick={() => handleTemplateSelect(template)}
                    className="w-full text-left p-3 rounded-lg bg-sentry-night hover:bg-sentry-surface-elevated transition-colors"
                  >
                    <h4 className="font-medium text-white">{template.name}</h4>
                    <p className="text-sm text-sentry-on-dark-muted mt-1">{template.body}</p>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettings && settings && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-sentry-surface-card rounded-xl max-w-md w-full max-h-[80vh] overflow-y-auto">
            <div className="p-4 border-b border-sentry-hairline-violet flex items-center justify-between">
              <h3 className="text-lg font-medium text-white">Configuración WhatsApp</h3>
              <button onClick={() => setShowSettings(false)} className="text-sentry-on-dark-muted hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-white">Activar WhatsApp</span>
                <button
                  onClick={() => updateSettings.mutate({ isEnabled: !settings.isEnabled })}
                  className="text-sentry-lime"
                >
                  {settings.isEnabled ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8 text-sentry-on-dark-faint" />}
                </button>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-white">Respuesta automática</span>
                <button
                  onClick={() => updateSettings.mutate({ autoReplyEnabled: !settings.autoReplyEnabled })}
                >
                  {settings.autoReplyEnabled ? <ToggleRight className="w-8 h-8 text-sentry-lime" /> : <ToggleLeft className="w-8 h-8 text-sentry-on-dark-faint" />}
                </button>
              </div>

              <div>
                <label className="text-sm text-sentry-on-dark-muted">Mensaje de respuesta automática</label>
                <textarea
                  value={settings.autoReplyMessage}
                  onChange={(e) => updateSettings.mutate({ autoReplyMessage: e.target.value })}
                  className="w-full mt-1 px-3 py-2 rounded-lg bg-sentry-night border border-sentry-hairline-violet text-white text-sm"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-sentry-on-dark-muted">Horario inicio</label>
                  <input
                    type="time"
                    value={settings.workingHoursStart}
                    onChange={(e) => updateSettings.mutate({ workingHoursStart: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-lg bg-sentry-night border border-sentry-hairline-violet text-white text-sm"
                  />
                </div>
                <div>
                  <label className="text-sm text-sentry-on-dark-muted">Horario fin</label>
                  <input
                    type="time"
                    value={settings.workingHoursEnd}
                    onChange={(e) => updateSettings.mutate({ workingHoursEnd: e.target.value })}
                    className="w-full mt-1 px-3 py-2 rounded-lg bg-sentry-night border border-sentry-hairline-violet text-white text-sm"
                  />
                </div>
              </div>

              <div className="p-3 bg-sentry-warning/10 rounded-lg border border-sentry-warning/30">
                <div className="flex items-center gap-2 text-sentry-warning">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="text-sm font-medium">Configuración avanzada</span>
                </div>
                <p className="text-sm text-sentry-warning/80 mt-1">
                  Para conectar con Twilio o Meta Business API, contacta al soporte técnico.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export { WhatsAppChat }
export default WhatsAppChat
