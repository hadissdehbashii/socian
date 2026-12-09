import type { Metadata } from "next";
import { Manuscript } from "@/components/manuscript";

export const metadata: Metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <Manuscript title="Terms of use">
      <p>
        Socion is an educational product about classical Model A Socionics. By creating an account
        you confirm you are at least 18 years old. You may not use results for employment, medical,
        or legal decisions.
      </p>
      <p>
        You keep the rights to text you write in your profile. Demo profiles are fictional. Do not
        scrape the question bank for commercial tests.
      </p>
      <p>
        We may suspend accounts for harassment, impersonation, or attempts to deanonymize other
        members. Intertype language is not an excuse for abuse.
      </p>
    </Manuscript>
  );
}
