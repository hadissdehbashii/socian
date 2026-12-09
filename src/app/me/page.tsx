"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { fetchMe } from "@/lib/me";
import { QUADRA_COLOR } from "@/lib/quadra";
import { TIMS, type TimCode } from "@socion/domain";
import { TypePortrait } from "@/components/type-people";

export default function MePage() {
  const router = useRouter();
  const qc = useQueryClient();
  const me = useQuery({ queryKey: ["me"], queryFn: fetchMe, retry: false });

  useEffect(() => {
    if (me.isError) {
      router.replace("/login?next=/me");
    }
  }, [me.isError, router]);

  if (me.isError) {
    return <p className="px-4 py-16 text-muted">Redirecting to sign in…</p>;
  }
  if (!me.data) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <p className="text-muted">Loading your profile…</p>
      </div>
    );
  }

  const d = me.data;
  const tim = d.typeCode && TIMS[d.typeCode as TimCode] ? TIMS[d.typeCode as TimCode] : null;

  async function logout() {
    await api("/auth/logout", { method: "POST" });
    await qc.invalidateQueries({ queryKey: ["me"] });
    router.push("/");
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="display text-4xl text-paper">{d.displayName}</h1>
      <p className="text-muted">@{d.username}</p>
      {tim ? (
        <div className="mt-6 flex items-center gap-4">
          <TypePortrait code={tim.code} className="h-32 w-24 shrink-0" />
          <p className="flex flex-col gap-1">
            <span className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full" style={{ background: QUADRA_COLOR[tim.quadra] }} />
              <Link href={`/explore/types/${tim.code.toLowerCase()}`} className="font-serif text-2xl text-paper">
                {tim.code} · {tim.western}
              </Link>
            </span>
            <span className="text-sm text-muted">({d.typeSource})</span>
          </p>
        </div>
      ) : (
        <p className="mt-4 text-muted">
          No type on the profile yet.{" "}
          <Link href="/assessment" className="text-gilt">
            Take the assessment
          </Link>
          .
        </p>
      )}
      <p className="mt-6 leading-7 text-muted">{d.bio || "No bio yet."}</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {d.interests.map((i) => (
          <span key={i} className="chip border border-white/15 text-muted">
            {i}
          </span>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap gap-3 text-sm">
        <Link href="/me/edit" className="rounded-full bg-paper px-4 py-2 text-ink">
          Edit profile
        </Link>
        <Link href="/me/privacy" className="rounded-full border border-white/20 px-4 py-2">
          Privacy
        </Link>
        <Link href="/me/assessments" className="rounded-full border border-white/20 px-4 py-2">
          Assessment history
        </Link>
        <Link href="/settings/safety" className="rounded-full border border-white/20 px-4 py-2">
          Safety
        </Link>
        <button type="button" onClick={() => void logout()} className="rounded-full border border-white/20 px-4 py-2">
          Sign out
        </button>
      </div>
    </div>
  );
}
