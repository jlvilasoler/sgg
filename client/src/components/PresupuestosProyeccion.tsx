import type { AuthUser } from "../types";
import { empresaOperativaSesionNombre } from "../utils/empresa-sesion";
import SgHubShell from "./hub/SgHubShell";
import { MenuAppIcon } from "./icons/MenuAppIcons";
import ProyeccionApp from "./presupuestos-proyeccion/ProyeccionApp";

interface Props {
  apiOnline: boolean;
  currentUser: AuthUser;
  onVolver: () => void;
}

/** Proyección de presupuesto personal: cada usuario solo ve y edita la suya. */
export default function PresupuestosProyeccion({
  apiOnline,
  currentUser,
  onVolver,
}: Props) {
  const empresaNombre =
    empresaOperativaSesionNombre(currentUser) ||
    currentUser.empresa_activa_nombre?.trim() ||
    currentUser.empresa_nombre?.trim() ||
    "Mi proyección";

  return (
    <div className="sg-module-page presupuestos-proyeccion-module-page">
      <SgHubShell
        activeId="proyeccion"
        items={[]}
        showDashboardInNav={false}
        showAsideNav={false}
        hideMainHead
        onNavigate={() => undefined}
        onVolverDashboard={onVolver}
        onVolverInicio={onVolver}
        apiOnline={apiOnline}
        title="Presupuestos"
        subtitle="Proyección personal"
        asideKicker="SAG"
        asideTitle="Presupuestos"
        asideLogo={<MenuAppIcon id="presupuestos_proyeccion" />}
        asideBrandExtra={
          <p className="sg-hub-aside-hint" style={{ marginTop: "0.5rem", opacity: 0.85 }}>
            {currentUser.nombre}
          </p>
        }
        navAriaLabel="Presupuestos"
        hubClassName="presupuestos-proyeccion--hub"
      >
        <ProyeccionApp
          apiOnline={apiOnline}
          currentUser={currentUser}
          empresaNombre={empresaNombre}
          empresaSesion={empresaOperativaSesionNombre(currentUser)}
        />
      </SgHubShell>
    </div>
  );
}
