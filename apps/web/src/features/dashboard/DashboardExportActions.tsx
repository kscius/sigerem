import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { downloadDashboardExport } from '@/lib/api';
import { toast } from 'sonner';
import { useState } from 'react';

export function DashboardExportActions() {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      await downloadDashboardExport();
      toast.success('Exportación iniciada');
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'No se pudo exportar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button variant="outline" size="sm" onClick={() => void handleExport()} disabled={loading} aria-label="Exportar dashboard CSV">
      <Download className="h-4 w-4 mr-2" />
      {loading ? 'Exportando...' : 'Exportar CSV'}
    </Button>
  );
}
