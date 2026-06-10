import { Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

interface BuscadorInputProps {
  value: string;
  onChange: (value: string) => void;
  onSearch: () => void;
  loading?: boolean;
}

export function BuscadorInput({ value, onChange, onSearch, loading }: BuscadorInputProps) {
  return (
    <div className="space-y-3">
      <Label htmlFor="buscador-texto">Describe la necesidad de tu municipio</Label>
      <Textarea
        id="buscador-texto"
        rows={5}
        placeholder="Describe la necesidad de tu municipio en lenguaje natural..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) onSearch();
        }}
      />
      <Button onClick={onSearch} disabled={!value.trim() || loading} className="gap-2">
        {loading ? <Spinner className="h-4 w-4" /> : <Search className="h-4 w-4" />}
        Buscar programas compatibles
      </Button>
    </div>
  );
}
