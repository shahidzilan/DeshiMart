import { Logo } from "@/components/logo";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-t-4 border-b border-t-forest border-b-line-strong">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center px-4 md:px-8">
          <Logo href="/" />
        </div>
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
    </>
  );
}
