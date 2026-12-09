import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 px-4 py-8 text-sm text-muted">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p>Socion is an educational Model A workspace. It is not a clinical tool.</p>
        <div className="flex gap-4">
          <Link href="/legal/privacy" className="hover:text-paper">
            Privacy
          </Link>
          <Link href="/legal/terms" className="hover:text-paper">
            Terms
          </Link>
          <Link href="/legal/community" className="hover:text-paper">
            Community
          </Link>
        </div>
      </div>
    </footer>
  );
}
