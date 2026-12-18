interface GlassAuthShellProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function GlassAuthShell({
  title,
  subtitle,
  children,
}: GlassAuthShellProps) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#e7edf7] via-[#dce4f1] to-[#e9eef8] px-4 py-12">
      {/* Subtle ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,0.75),transparent_48%),radial-gradient(circle_at_82%_80%,rgba(196,208,230,0.45),transparent_52%)]"
      />

      {/* Centered composition: 3D matte spheres layered behind frosted glass panel */}
      <main className="relative z-10 w-full max-w-[540px]">
        {/* Top-center large pearl sphere */}
        <div
          aria-hidden="true"
          className="sphere-pearl animate-float-slow pointer-events-none absolute -top-24 left-[36%] z-0 h-[205px] w-[205px] sm:h-[225px] sm:w-[225px]"
        />

        {/* Mid-left sphere peeking outside left edge */}
        <div
          aria-hidden="true"
          className="sphere-pearl animate-float-slow-reverse pointer-events-none absolute top-[14%] -left-14 z-0 h-[165px] w-[165px] sm:-left-16 sm:h-[185px] sm:w-[185px]"
        />

        {/* Left-inner soft depth sphere creating frosted shadow inside card */}
        <div
          aria-hidden="true"
          className="sphere-mist pointer-events-none absolute top-[24%] left-[4%] z-0 h-[155px] w-[155px] opacity-80"
        />

        {/* Center-behind soft depth sphere behind password area */}
        <div
          aria-hidden="true"
          className="sphere-mist pointer-events-none absolute top-[35%] left-[31%] z-0 h-[180px] w-[180px] opacity-65"
        />

        {/* Lower-right sphere peeking outside right-bottom edge */}
        <div
          aria-hidden="true"
          className="sphere-pearl animate-float-slow-reverse pointer-events-none absolute right-[-44px] bottom-[2%] z-0 h-[185px] w-[185px] sm:-right-14 sm:h-[205px] sm:w-[205px]"
        />

        {/* Right-inner soft depth sphere creating frosted shadow at bottom-right */}
        <div
          aria-hidden="true"
          className="sphere-mist pointer-events-none absolute right-[6%] bottom-[10%] z-0 h-[150px] w-[150px] opacity-80"
        />

        {/* Bottom-left large pearl sphere */}
        <div
          aria-hidden="true"
          className="sphere-pearl animate-float-slow pointer-events-none absolute -bottom-24 left-[5%] z-0 h-[215px] w-[215px] sm:h-[240px] sm:w-[240px]"
        />

        {/* Frosted glass card */}
        <section className="glass-panel relative z-10 w-full rounded-[22px] border border-white/75 px-7 py-10 sm:px-14 sm:py-12">
          <h1 className="text-center text-[25px] font-normal tracking-[0.22em] text-[#2c384a] sm:text-[28px]">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-2 text-center text-xs text-[#5d6b82]">{subtitle}</p>
          ) : null}

          <div className="mt-7">{children}</div>
        </section>
      </main>
    </div>
  );
}
