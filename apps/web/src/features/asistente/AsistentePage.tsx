import { useCallback, useState } from 'react';
import { PageState } from '@/components/PageState';
import { useAsyncData } from '@/hooks/use-async-data';
import { consultarAsistente, fetchAsistenteEstado, fetchAsistenteSugerencias } from '@/lib/api';
import { SIGEREM_BRAND } from '@/config/brand';
import { AsistenteChat, type ChatMessage } from './AsistenteChat';
import { AsistenteEstadoBadge } from './AsistenteEstado';
import { toast } from 'sonner';

let msgId = 0;

export function AsistentePage() {
  const [mensajes, setMensajes] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);

  const loader = useCallback(async () => {
    const [estado, sugerencias] = await Promise.all([
      fetchAsistenteEstado().catch(() => ({ disponible: true })),
      fetchAsistenteSugerencias().catch(() => [...SIGEREM_BRAND.assistantSuggestions]),
    ]);
    return { estado, sugerencias };
  }, []);

  const { data, loading, error, reload } = useAsyncData(loader, []);

  const sendMessage = async (texto: string) => {
    if (!texto.trim() || sending) return;
    const userMsg: ChatMessage = {
      id: String(++msgId),
      role: 'user',
      content: texto.trim(),
      timestamp: new Date(),
    };
    setMensajes((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);
    try {
      const resp = await consultarAsistente(texto.trim());
      const content =
        resp.respuestas[0]?.respuesta ??
        resp.fallback ??
        'No encontre una respuesta especifica. Contacta a tu asesor estatal.';
      setMensajes((prev) => [
        ...prev,
        {
          id: String(++msgId),
          role: 'assistant',
          content,
          timestamp: new Date(),
        },
      ]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Error en consulta');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">Asistente Virtual</h2>
          <p className="text-muted-foreground">Consultas frecuentes sobre programas y tramites</p>
        </div>
        {data && <AsistenteEstadoBadge estado={data.estado} />}
      </div>

      <PageState loading={loading} error={error} onRetry={reload}>
        {data && (
          <AsistenteChat
            mensajes={mensajes}
            input={input}
            onInputChange={setInput}
            onSend={() => void sendMessage(input)}
            sugerencias={data.sugerencias}
            onSugerencia={(s) => void sendMessage(s)}
            loading={sending}
          />
        )}
      </PageState>
    </div>
  );
}
