import { useCallback } from 'react';
import { PageState } from '@/components/PageState';
import { useAsyncData } from '@/hooks/use-async-data';
import {
  fetchAdminMunicipios,
  fetchAdminUsuarios,
  fetchCategorias,
  fetchConfiguracion,
  fetchDependencias,
} from '@/lib/api';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { UsuariosTab } from './UsuariosTab';
import { MunicipiosTab } from './MunicipiosTab';
import { CategoriasTab } from './CategoriasTab';
import { DependenciasTab } from './DependenciasTab';
import { ConfiguracionTab } from './ConfiguracionTab';

export function AdministracionPage() {
  const loader = useCallback(async () => {
    const [usuarios, municipios, categorias, dependencias, config] = await Promise.all([
      fetchAdminUsuarios(),
      fetchAdminMunicipios(),
      fetchCategorias(),
      fetchDependencias(),
      fetchConfiguracion(),
    ]);
    return { usuarios, municipios, categorias, dependencias, config };
  }, []);

  const { data, loading, error, reload } = useAsyncData(loader, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">Administracion del Sistema</h2>
        <p className="text-muted-foreground">Usuarios, catalogos y configuracion general</p>
      </div>

      <PageState loading={loading} error={error} onRetry={reload}>
        {data && (
          <Tabs defaultValue="usuarios">
            <TabsList className="flex flex-wrap h-auto">
              <TabsTrigger value="usuarios">Usuarios</TabsTrigger>
              <TabsTrigger value="municipios">Municipios</TabsTrigger>
              <TabsTrigger value="categorias">Categorias</TabsTrigger>
              <TabsTrigger value="dependencias">Dependencias</TabsTrigger>
              <TabsTrigger value="config">Configuracion</TabsTrigger>
            </TabsList>
            <TabsContent value="usuarios" className="mt-4">
              <UsuariosTab
                usuarios={data.usuarios}
                municipios={data.municipios}
                dependencias={data.dependencias}
                onRefresh={reload}
              />
            </TabsContent>
            <TabsContent value="municipios" className="mt-4">
              <MunicipiosTab municipios={data.municipios} onRefresh={reload} />
            </TabsContent>
            <TabsContent value="categorias" className="mt-4">
              <CategoriasTab categorias={data.categorias} onRefresh={reload} />
            </TabsContent>
            <TabsContent value="dependencias" className="mt-4">
              <DependenciasTab dependencias={data.dependencias} onRefresh={reload} />
            </TabsContent>
            <TabsContent value="config" className="mt-4">
              <ConfiguracionTab config={data.config} onSaved={reload} />
            </TabsContent>
          </Tabs>
        )}
      </PageState>
    </div>
  );
}
