"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { RELATION_COPY, TIM_CODES, type RelationKind, type TimCode } from "@socion/domain";
import { ApiError, api } from "@/lib/api";
import { fetchMe, type Person } from "@/lib/me";
import { QUADRA_COLOR } from "@/lib/quadra";
import { TypePortrait } from "@/components/type-people";

type RelationPayload =
  | {
      available: true;
      from: string;
      to: string;
      relation: {
        kind: RelationKind;
        name: string;
        summary: string;
        ease: string;
        friction: string;
        modelA: string;
      };
      note: string;
    }
  | { available: false; message: string };

export default function PersonPage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params);
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);
  const me = useQuery({ queryKey: ["me"], queryFn: fetchMe, retry: false });
  const person = useQuery({
    queryKey: ["person", username],
    queryFn: () => api<Person>(`/people/${username}`),
    enabled: Boolean(me.data),
  });
  const relation = useQuery({
    queryKey: ["relation", username],
    queryFn: () => api<RelationPayload>(`/people/${username}/relation`),
    enabled: Boolean(me.data && person.data),
  });

  useEffect(() => {
    if (me.isError) {
      router.replace(`/login?next=/people/${username}`);
    }
  }, [me.isError, router, username]);

  if (me.isError) {
    return <p className="px-4 py-16 text-muted">Redirecting to sign in…</p>;
  }
  if (person.isError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <p className="text-muted">
          {person.error instanceof ApiError ? person.error.message : "No member with that name."}
        </p>
      </div>
    );
  }
  if (!person.data) {
    return <p className="px-4 py-16 text-muted">Loading profile…</p>;
  }
  const p = person.data;
  const rel = relation.data;

  async function block() {
    await api("/blocks", { method: "POST", body: JSON.stringify({ username }) });
    setMessage("Blocked. They will not appear in your directory.");
    router.push("/people");
  }

  async function report(reason: string) {
    await api("/reports", {
      method: "POST",
      body: JSON.stringify({ username, reason, details: "Reported from profile" }),
    });
    setMessage("Report recorded. A moderator can review it.");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="text-sm font-semibold text-gilt">{p.isDemo ? "Sample member" : "Member"}</p>
      <div className="mt-4 flex items-start gap-4">
        {p.typeCode && TIM_CODES.includes(p.typeCode as TimCode) ? (
          <TypePortrait code={p.typeCode as TimCode} className="h-32 w-24 shrink-0" />
        ) : null}
        <div>
      <h1 className="font-serif text-4xl text-paper">{p.displayName}</h1>
      <p className="text-muted">@{p.username}</p>
      {p.typeMeta ? (
        <p className="mt-4 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full" style={{ background: QUADRA_COLOR[p.typeMeta.quadra] }} />
          <Link href={`/explore/types/${p.typeCode!.toLowerCase()}`} className="font-serif text-2xl text-paper">
            {p.typeCode} · {p.typeMeta.western} · {p.typeMeta.name}
          </Link>
        </p>
      ) : (
        <p className="mt-4 text-muted">Type is private or unset.</p>
      )}
        </div>
      </div>
      <p className="mt-6 leading-7 text-muted">{p.bio || "No public bio."}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {p.interests.map((i) => (
          <span key={i} className="chip border border-white/15 text-muted">
            {i}
          </span>
        ))}
      </div>
      {p.languages.length > 0 ? (
        <p className="mt-3 text-sm text-muted">Languages: {p.languages.join(", ")}</p>
      ) : null}

      <section className="mt-10 border border-gilt/30 bg-ink-2 p-5">
        <h2 className="font-serif text-2xl text-paper">Intertype reading</h2>
        {rel && rel.available ? (
          <>
            <p className="mt-2 text-sm font-semibold text-gilt">{rel.relation.name}</p>
            <p className="mt-2 text-muted">
              From {rel.from} toward {rel.to}. {rel.relation.summary}
            </p>
            <p className="mt-2 text-sm text-muted">{rel.relation.modelA}</p>
            <p className="mt-2 text-sm text-muted">Ease: {rel.relation.ease}</p>
            <p className="mt-1 text-sm text-muted">Friction: {rel.relation.friction}</p>
            <p className="mt-3 text-xs text-muted">{rel.note}</p>
            <Link href={`/explore/relations/${rel.relation.kind}`} className="mt-3 inline-block text-sm text-gilt">
              {RELATION_COPY[rel.relation.kind].name} in the hub
            </Link>
          </>
        ) : (
          <p className="mt-3 text-muted">
            {rel && !rel.available
              ? rel.message
              : "Both profiles need a visible type before a relation exists."}
          </p>
        )}
      </section>

      {!p.isOwner ? (
        <div className="mt-8 flex flex-wrap gap-3 text-sm">
          <button type="button" onClick={() => void block()} className="rounded-full border border-white/20 px-4 py-2">
            Block
          </button>
          <button
            type="button"
            onClick={() => void report("harassment")}
            className="rounded-full border border-white/20 px-4 py-2"
          >
            Report
          </button>
        </div>
      ) : (
        <Link href="/me/edit" className="mt-8 inline-block text-gilt">
          This is you — edit profile
        </Link>
      )}
      {message ? <p className="mt-4 text-sm text-gilt">{message}</p> : null}
    </div>
  );
}
