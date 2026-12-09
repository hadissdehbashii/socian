"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, startTransition, ViewTransition } from "react";
import { useQuery } from "@tanstack/react-query";
import { QUADRAS, TIM_CODES, type TimCode } from "@socion/domain";
import { ApiError, api } from "@/lib/api";
import { fetchMe, type Person } from "@/lib/me";
import { QUADRA_COLOR } from "@/lib/quadra";
import { TypePortrait } from "@/components/type-people";

function PeopleDirectory() {
  const router = useRouter();
  const params = useSearchParams();
  const type = (params.get("type") ?? "").slice(0, 4);
  const quadra = (params.get("quadra") ?? "").slice(0, 8);
  const q = (params.get("q") ?? "").slice(0, 40);
  const me = useQuery({ queryKey: ["me"], queryFn: fetchMe, retry: false });

  const people = useQuery({
    queryKey: ["people", type, quadra, q],
    queryFn: () => {
      const sp = new URLSearchParams();
      if (type) sp.set("type", type);
      if (quadra) sp.set("quadra", quadra);
      if (q) sp.set("q", q);
      const suffix = sp.toString() ? `?${sp}` : "";
      return api<Person[]>(`/people${suffix}`);
    },
    enabled: Boolean(me.data),
  });

  if (me.isError) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16">
        <h1 className="text-4xl text-paper">People</h1>
        <p className="mt-4 text-muted">
          The directory is for members. Sign in to browse types and read the intertype relation
          from your profile to theirs.
        </p>
        <Link href="/login?next=/people" className="btn btn-primary mt-6">
          Sign in
        </Link>
      </div>
    );
  }

  function setFilter(next: Record<string, string>) {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v) sp.set(k, v);
      else sp.delete(k);
    }
    startTransition(() => {
      router.replace(`/people?${sp.toString()}`);
    });
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="display text-4xl text-paper sm:text-5xl">People</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Browse members by type and quadra. Relations are classical information interaction — not a
        match score. Romance intent is stored but hidden in this release.
      </p>
      <form
        className="mt-8 grid gap-3 sm:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          setFilter({ q: String(form.get("q") || "").slice(0, 40) });
        }}
      >
        <select className="field" value={type} onChange={(e) => setFilter({ type: e.target.value, quadra: "" })}>
          <option value="">Any type</option>
          {TIM_CODES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select className="field" value={quadra} onChange={(e) => setFilter({ quadra: e.target.value, type: "" })}>
          <option value="">Any quadra</option>
          {QUADRAS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <input
          className="field"
          name="q"
          defaultValue={q}
          maxLength={40}
          placeholder="Search name or username"
        />
      </form>
      {people.isError ? (
        <p className="mt-8 text-danger">
          {people.error instanceof ApiError ? people.error.message : "Could not load people."}
        </p>
      ) : null}
      <ul className="mt-10 grid gap-6 sm:grid-cols-2">
        {(people.data ?? []).map((p) => (
          <li key={p.username}>
            <ViewTransition>
            <Link
              href={`/people/${p.username}`}
              className="cave-card flex items-start gap-3"
              style={{
                ["--cave-glow" as string]: p.typeMeta ? QUADRA_COLOR[p.typeMeta.quadra] : "#c56026",
              }}
            >
              {p.typeCode && TIM_CODES.includes(p.typeCode as TimCode) ? (
                <TypePortrait code={p.typeCode as TimCode} className="h-24 w-16 shrink-0" />
              ) : null}
              <span className="min-w-0">
              <p className="text-2xl text-paper">{p.displayName}</p>
              <p className="text-sm text-muted">@{p.username}{p.isDemo ? " · sample member" : ""}</p>
              {p.typeMeta ? (
                <p className="mt-2 flex items-center gap-2 text-sm">
                  <span className="h-2 w-2 rounded-full" style={{ background: QUADRA_COLOR[p.typeMeta.quadra] }} />
                  {p.typeCode} · {p.typeMeta.western}
                  {p.relationKind ? <span className="text-muted"> · {p.relationKind}</span> : null}
                </p>
              ) : (
                <p className="mt-2 text-sm text-muted">Type hidden or unset</p>
              )}
              <p className="mt-2 line-clamp-3 text-sm text-muted">{p.bio}</p>
              </span>
            </Link>
            </ViewTransition>
          </li>
        ))}
      </ul>
      {people.data?.length === 0 ? (
        <p className="mt-10 text-muted">
          No members of this type yet —{" "}
          <Link href={type ? `/explore/types/${type.toLowerCase()}` : "/explore/types"} className="text-gilt">
            read the type
          </Link>{" "}
          or invite someone.
        </p>
      ) : null}
    </div>
  );
}

export default function PeoplePage() {
  return (
    <Suspense fallback={<p className="px-4 py-16 text-muted">Opening the directory…</p>}>
      <PeopleDirectory />
    </Suspense>
  );
}
