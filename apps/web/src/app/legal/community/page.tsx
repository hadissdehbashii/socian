import type { Metadata } from "next";
import { Manuscript } from "@/components/manuscript";

export const metadata: Metadata = { title: "Community guidelines" };

export default function CommunityPage() {
  return (
    <Manuscript title="Community guidelines">
      <p>
        Argue about Model A, not about people’s worth. Type language is a hypothesis. Using
        “conflict” or “PoLR” as a slur is still harassment.
      </p>
      <p>
        No typing children. No medical or diagnostic claims. No scraping other members. Block and
        report exist; use them.
      </p>
      <p>
        School differences (SHS, DCNH, Reinin-as-typing) can be discussed as labeled variants. Do
        not present them as this site’s scoring model.
      </p>
    </Manuscript>
  );
}
