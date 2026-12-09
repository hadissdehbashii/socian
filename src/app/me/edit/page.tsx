"use client";

import { TIM_CODES, TIMS } from "@socion/domain";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ApiError, api } from "@/lib/api";
import { fetchMe } from "@/lib/me";

export default function EditMePage() {
  const router = useRouter();
  const qc = useQueryClient();
  const me = useQuery({ queryKey: ["me"], queryFn: fetchMe, retry: false });
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (me.isError) {
    router.replace("/login?next=/me/edit");
    return null;
  }
  if (!me.data) return <p className="px-4 py-16 text-muted">Loading…</p>;
  const d = me.data;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    setError(null);
    const form = new FormData(e.currentTarget);
    const typeCode = String(form.get("typeCode") || "");
    const interests = String(form.get("interests") || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 24);
    const languages = String(form.get("languages") || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 12);
    try {
      await api("/me", {
        method: "PATCH",
        body: JSON.stringify({
          displayName: String(form.get("displayName") || ""),
          bio: String(form.get("bio") || ""),
          interests,
          languages,
          typeCode: typeCode ? typeCode : null,
          typeSource: typeCode ? "self" : "unset",
        }),
      });
      await qc.invalidateQueries({ queryKey: ["me"] });
      router.push("/me");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <h1 className="font-serif text-3xl text-paper">Edit profile</h1>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block text-sm text-muted">
          Display name
          <input className="field mt-1" name="displayName" defaultValue={d.displayName} required />
        </label>
        <label className="block text-sm text-muted">
          Bio
          <textarea className="field mt-1 min-h-32" name="bio" defaultValue={d.bio} maxLength={1200} />
        </label>
        <label className="block text-sm text-muted">
          Interests (comma separated)
          <input className="field mt-1" name="interests" defaultValue={d.interests.join(", ")} />
        </label>
        <label className="block text-sm text-muted">
          Languages
          <input className="field mt-1" name="languages" defaultValue={d.languages.join(", ")} />
        </label>
        <label className="block text-sm text-muted">
          Confirmed type (override)
          <select className="field mt-1" name="typeCode" defaultValue={d.typeCode ?? ""}>
            <option value="">Unset</option>
            {TIM_CODES.map((code) => (
              <option key={code} value={code}>
                {code} · {TIMS[code].western} · {TIMS[code].name}
              </option>
            ))}
          </select>
        </label>
        <p className="text-xs text-muted">
          Overriding marks the type as self-assigned. Retakes will not silently replace it.
        </p>
        {error ? <p className="text-sm text-danger">{error}</p> : null}
        <button type="submit" disabled={pending} className="rounded-full bg-paper px-5 py-3 text-ink">
          {pending ? "Saving…" : "Save"}
        </button>
      </form>
    </div>
  );
}
