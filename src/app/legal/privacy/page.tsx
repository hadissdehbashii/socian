import type { Metadata } from "next";
import { Manuscript } from "@/components/manuscript";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <Manuscript title="Privacy">
      <p>
        Assessment answers and full posteriors are visible only to you. Type, bio, interests, and
        languages follow the privacy flags on your profile. Exact location is not collected in this
        release.
      </p>
      <p>
        Authentication uses httpOnly cookies. Passwords are stored with Argon2id. You can export a
        JSON of your profile and assessment history, and you can anonymize the account.
      </p>
      <p>
        Demo members are fictional seed data. Reports are stored for moderators. We do not sell
        profiles.
      </p>
    </Manuscript>
  );
}
