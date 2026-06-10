import { useCallback, useState } from 'react';
import { Upload } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = ['application/pdf', 'image/jpeg', 'image/png'];

interface DocumentoUploadAreaProps {
  onUpload: (file: File) => Promise<void>;
  disabled?: boolean;
}

export function DocumentoUploadArea({ onUpload, disabled }: DocumentoUploadAreaProps) {
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleFile = useCallback(
    async (file: File) => {
      if (!ALLOWED.includes(file.type)) {
        toast.error('Solo se permiten archivos PDF, JPG o PNG.');
        return;
      }
      if (file.size > MAX_BYTES) {
        toast.error('El archivo no debe superar 10 MB.');
        return;
      }
      setBusy(true);
      try {
        await onUpload(file);
      } finally {
        setBusy(false);
      }
    },
    [onUpload],
  );

  return (
    <label
      className={cn(
        'flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-8 cursor-pointer transition-colors',
        dragging ? 'border-primary bg-primary/5' : 'border-muted-foreground/30',
        (disabled || busy) && 'opacity-50 pointer-events-none',
      )}
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) void handleFile(file);
      }}
    >
      <Upload className="h-8 w-8 text-muted-foreground" aria-hidden />
      <span className="text-sm text-muted-foreground text-center">
        {busy ? 'Subiendo...' : 'Arrastra un archivo o haz clic (PDF/JPG/PNG, max 10 MB)'}
      </span>
      <input
        type="file"
        className="sr-only"
        accept=".pdf,.jpg,.jpeg,.png"
        disabled={disabled || busy}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
          e.target.value = '';
        }}
        aria-label="Subir documento"
      />
    </label>
  );
}
