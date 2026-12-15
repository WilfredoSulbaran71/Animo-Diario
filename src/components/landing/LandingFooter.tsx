
export function LandingFooter() {
  return (
    <footer className="bg-[#123F3B] px-6 py-10 text-white sm:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <a
              href="/"
              className="font-display text-2xl font-bold tracking-tight"
              aria-label="Ánimo Diario - Inicio"
            >
              Ánimo<span className="text-[#C4D7B5]">Diario.</span>
            </a>

            <p className="mt-3 max-w-sm text-sm leading-relaxed text-white/65">
              Un espacio para reconocer tus emociones y encontrar motivación,
              un día a la vez.
            </p>
          </div>

          <nav
            aria-label="Navegación del pie de página"
            className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-white/80"
          >
            <a
              href="/"
              className="transition hover:text-[#C4D7B5]"
            >
              Inicio
            </a>

            <a
              href="#solicitar-invitacion"
              className="transition hover:text-[#C4D7B5]"
            >
              Solicitar invitación
            </a>
          </nav>
        </div>

        <div className="mt-9 border-t border-white/15 pt-6">
          <div className="flex flex-col gap-3 text-xs leading-relaxed text-white/55 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {new Date().getFullYear()} Ánimo Diario. Todos los derechos reservados.
            </p>

            <div className="sm:text-right">
              <p>
                Desarrollado por{' '}
                <span className="font-semibold text-white/85">
                  Ing. Wilfredo Sulbarán
                </span>
                {' · '}
                <span className="font-semibold text-[#C4D7B5]">
                  Artiwebsite
                </span>
              </p>

              <p className="mt-1 italic text-[#C4D7B5]">
                Tecnología e ideas venezolanas al servicio del mundo.
              </p>

              <p className="mt-2">
                <a
                  href="/admin"
                  className="text-white/45 transition-colors hover:text-white/80"
                  aria-label="Acceso administrativo"
                >
                  Acceso administrativo
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
