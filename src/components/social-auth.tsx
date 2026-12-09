"use client";

import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

const ERRORS: Record<string, string> = {
  oauth_unavailable: "Google and GitHub sign-in need app credentials. Email sign-in still works.",
  oauth_denied: "That sign-in was cancelled.",
  oauth_failed: "That sign-in did not complete. Try email, or try again.",
};

export function SocialAuth({ next }: { next?: string }) {
  const params = useSearchParams();
  const errorCode = params.get("error") || "";
  const providers = useQuery({
    queryKey: ["oauth-providers"],
    queryFn: () => api<{ google: boolean; github: boolean }>("/auth/oauth/providers"),
  });
  const suffix = next ? `?next=${encodeURIComponent(next)}` : "";
  const googleOn = providers.data?.google ?? false;
  const githubOn = providers.data?.github ?? false;
  const message = ERRORS[errorCode];

  return (
    <div className="mt-6 space-y-3">
      {message ? <p className="text-sm text-danger">{message}</p> : null}
      <a
        href={googleOn ? `/api/v1/auth/google${suffix}` : undefined}
        aria-disabled={!googleOn}
        className={`btn btn-ghost w-full ${googleOn ? "" : "pointer-events-none opacity-50"}`}
      >
        Continue with Google
      </a>
      <a
        href={githubOn ? `/api/v1/auth/github${suffix}` : undefined}
        aria-disabled={!githubOn}
        className={`btn btn-ghost w-full ${githubOn ? "" : "pointer-events-none opacity-50"}`}
      >
        Continue with GitHub
      </a>
      {!googleOn && !githubOn && !providers.isLoading ? (
        <p className="text-sm text-muted">
          Social sign-in is off until Google and GitHub app credentials are added. Use email for now.
        </p>
      ) : null}
    </div>
  );
}
