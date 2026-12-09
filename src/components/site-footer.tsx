import Link from "next/link";
import { CrystalMark } from "@/components/adventure";

export function SiteFooter() {
  return (
    <footer className="border-t border-ice/10 px-4 py-10 text-sm text-muted">
      <div className="mx-auto flex max-w-6xl flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2">
          <CrystalMark className="h-5 w-5" />
          Socion is an educational Model A workspace. It is not a clinical tool.
        </p>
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
