import { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { LogOut, Menu } from 'lucide-react';
import { useAuth } from '@/app/AuthProvider';
import { navForRole, type NavItem } from '@/lib/access';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { SIGEREM_BRAND } from '@/config/brand';

function SidebarNav({
  items,
  onNavigate,
}: {
  items: NavItem[];
  onNavigate?: () => void;
}) {
  return (
    <nav className="flex-1 p-3 space-y-1 overflow-y-auto" aria-label="Navegacion principal">
      {items.map((item) => (
        <NavLink
          key={item.path}
          to={item.path}
          onClick={onNavigate}
          className={({ isActive }) =>
            cn(
              'block rounded-md px-3 py-2 text-sm transition-colors',
              isActive
                ? 'bg-primary text-primary-foreground font-medium'
                : 'text-foreground/80 hover:bg-muted',
            )
          }
        >
          {({ isActive }) => (
            <span aria-current={isActive ? 'page' : undefined}>{item.label}</span>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

function SidebarFooter({ onNavigate }: { onNavigate?: () => void }) {
  const { user, logout } = useAuth();

  return (
    <div className="p-4 border-t">
      <p className="text-sm font-medium truncate">{user?.nombreCompleto ?? user?.email}</p>
      <p className="text-xs text-muted-foreground mb-3">{user?.role}</p>
      <Button
        variant="outline"
        size="sm"
        className="w-full"
        onClick={() => {
          onNavigate?.();
          logout();
        }}
        aria-label="Cerrar sesión"
      >
        <LogOut className="h-4 w-4 mr-2" aria-hidden />
        Cerrar sesión
      </Button>
    </div>
  );
}

function SidebarBrand() {
  return (
    <div className="p-5 border-b">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {SIGEREM_BRAND.institution}
      </p>
      <h1 className="text-lg font-bold text-primary">{SIGEREM_BRAND.productName}</h1>
      <p className="text-xs text-muted-foreground mt-1">{SIGEREM_BRAND.tagline}</p>
    </div>
  );
}

export function AppLayout() {
  const { user } = useAuth();
  const items = navForRole(user?.role);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-muted/30">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:top-2 focus:left-2 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
      >
        Saltar al contenido
      </a>

      <aside className="hidden md:flex w-64 shrink-0 border-r bg-card flex-col">
        <SidebarBrand />
        <SidebarNav items={items} />
        <SidebarFooter />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-64 p-0 flex flex-col">
          <SheetHeader className="sr-only">
            <SheetTitle>Menu de navegacion</SheetTitle>
            <SheetDescription>Navegacion principal de SIGEREM</SheetDescription>
          </SheetHeader>
          <SidebarBrand />
          <SidebarNav items={items} onNavigate={() => setMobileOpen(false)} />
          <SidebarFooter onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b bg-card px-4 md:px-6 flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden shrink-0"
            onClick={() => setMobileOpen(true)}
            aria-label="Abrir menu de navegacion"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <span className="text-sm text-muted-foreground truncate">{SIGEREM_BRAND.fullName}</span>
        </header>
        <Separator />
        <main id="main-content" className="flex-1 p-4 md:p-6 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
