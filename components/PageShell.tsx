import { SiteHeader, TabBar } from "./SiteHeader";

export function PageShell({
  children,
  action,
  banner = false,
  wide = false,
  tabs = true,
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
  banner?: boolean;
  wide?: boolean;
  tabs?: boolean;
}) {
  return (
    <>
      <div className="sticky top-0 z-30">
        <SiteHeader action={action} />
        {banner ? <SimulationBanner /> : null}
      </div>
      <main
        id="content"
        className={`mx-auto w-full flex-1 px-4 py-4 lg:px-8 lg:py-8 ${tabs ? "pb-28 lg:pb-8" : ""} ${wide ? "max-w-[1120px]" : "max-w-lg"}`}
      >
        {children}
      </main>
      {tabs ? <TabBar /> : null}
    </>
  );
}

export function SimulationBanner() {
  return (
    <p className="sim-banner" role="note">
      SIMULATION · TRAINING ONLY · NOT AFFILIATED
    </p>
  );
}
