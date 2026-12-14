
export function PageGlow() {
  return (
    <div
      
      data-page-glow
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-x-clip"
    >
      <div className="absolute top-[-583px] left-[657px] h-[920px] w-[920px] rounded-full bg-[var(--glow-page)] blur-[170px] max-lg:top-[-170px] max-lg:left-[35px] max-lg:h-[428px] max-lg:w-[465px] max-lg:blur-[85px]" />
    </div>
  );
}
