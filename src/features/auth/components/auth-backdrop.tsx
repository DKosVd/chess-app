import { STR } from '@/ui/strings';


export function AuthBackdrop() {
  return (
    <div
      data-auth-backdrop
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <div className="absolute inset-0 bg-[url(/auth/backdrop-mobile.jpg)] bg-cover bg-center bg-no-repeat lg:bg-[url(/auth/backdrop-desktop.jpg)]" />
      <img
        src="/auth/wordmark.png"
        alt={STR.appNameShort}
        width={450}
        height={159}
        className="absolute bottom-5 left-4 w-[62%] max-w-[273px] sm:bottom-8 sm:left-8 sm:max-w-[340px] lg:bottom-[8%] lg:left-[9.7%] lg:w-[450px] lg:max-w-none"
      />
    </div>
  );
}
