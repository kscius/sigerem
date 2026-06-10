import { useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AsistenteMensaje, type ChatMessage } from './AsistenteMensaje';

export type { ChatMessage };

interface AsistenteChatProps {
  mensajes: ChatMessage[];
  input: string;
  onInputChange: (v: string) => void;
  onSend: () => void;
  sugerencias: string[];
  onSugerencia: (texto: string) => void;
  loading?: boolean;
}

export function AsistenteChat({
  mensajes,
  input,
  onInputChange,
  onSend,
  sugerencias,
  onSugerencia,
  loading,
}: AsistenteChatProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [mensajes]);

  return (
    <div className="flex flex-col h-[calc(100vh-220px)] min-h-[400px] rounded-lg border bg-card">
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {mensajes.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-8">
            Haz una pregunta sobre programas, plazos o tramites.
          </p>
        )}
        {mensajes.map((m) => (
          <AsistenteMensaje key={m.id} mensaje={m} />
        ))}
        {loading && (
          <p className="text-sm text-muted-foreground animate-pulse" role="status">
            Escribiendo...
          </p>
        )}
        <div ref={bottomRef} />
      </div>

      {sugerencias.length > 0 && mensajes.length === 0 && (
        <div className="px-4 pb-2 flex flex-wrap gap-2">
          {sugerencias.map((s) => (
            <Button key={s} variant="outline" size="sm" className="text-xs" onClick={() => onSugerencia(s)}>
              {s}
            </Button>
          ))}
        </div>
      )}

      <div className="border-t p-4 flex gap-2">
        <Input
          value={input}
          onChange={(e) => onInputChange(e.target.value)}
          placeholder="Escribe tu pregunta..."
          onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && onSend()}
          aria-label="Mensaje para el asistente"
        />
        <Button onClick={onSend} disabled={!input.trim() || loading} aria-label="Enviar mensaje">
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
