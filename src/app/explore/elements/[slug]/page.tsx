import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ELEMENT_INFO, ELEMENTS, TIM_LIST, type Element } from "@socion/domain";
import { Manuscript } from "@/components/manuscript";
import { Disclaimer } from "@/components/disclaimer";

const COPY: Record<Element, { body: string[] }> = {
  Ne: {
    body: [
      "Ne tracks unused possibilities. In a stalled meeting it looks for a different problem definition; in a person it notices latent talent that has not been organized yet.",
      "As a leading function it can look restless: many frames, few finished objects. As a suggestive function it often feels like relief when someone else opens a window you did not know was there.",
      "It is easy to bleed Ne into Ni (“I think about the future”) or into Fe (“I am open and enthusiastic”). The tell is whether the information is about alternative meanings, not about timing or mood.",
    ],
  },
  Ni: {
    body: [
      "Ni tracks how a process ripens. It is less “ideas” than implication: what this will have meant, when the wave actually breaks, which threads are already dying.",
      "Leading Ni often looks like waiting, forecasting, or refusing to start until the inner clock agrees. Unvalued Ni can look like impatience with vague timelines.",
      "Do not confuse it with anxiety or with Si’s bodily pace. Ni is information about unfolding, not about whether the chair is comfortable.",
    ],
  },
  Se: {
    body: [
      "Se is information about kinetic reality — force, territory, who can act, how much pressure the field currently holds. It is not “athleticism” and it is not cruelty.",
      "Leading Se notices the actual contest in a room. Suggestive Se often wants someone else to take the physical or political initiative.",
      "A common bleed is calling any extraversion Se, or calling any conflict Se. Se can be quiet; it is still about impact in space, not about talking volume.",
    ],
  },
  Si: {
    body: [
      "Si is information about concrete wellbeing: rhythm, health, familiarity, whether a process is livable in the body and the day.",
      "Leading Si tunes the environment. It is not laziness. Unvalued Si can produce impressive work that is miserable to inhabit.",
      "Tests often smear Si with Fi (“I care about comfort and people”). Comfort here is sensory homeostasis, not personal loyalty.",
    ],
  },
  Te: {
    body: [
      "Te is information about external workability: methods, rates, facts that change what you do next, whether the machine actually runs.",
      "Leading Te organizes the world as a workflow. It can be impatient with models that do not pay rent. Suggestive Te often wants a clear procedure handed over.",
      "It is not “being smart.” Ti can be equally rigorous without caring whether the spreadsheet closes.",
    ],
  },
  Ti: {
    body: [
      "Ti is information about internal coherence: categories, rules, whether a statement contradicts the rest of the model.",
      "Leading Ti will pause a practical plan to fix a definition. Unvalued Ti may ship something that works while remaining internally sloppy.",
      "MBTI folklore treats Ti as a geek hobby. In Model A it is a full information channel — present in every TIM, in some seat.",
    ],
  },
  Fe: {
    body: [
      "Fe is information about shared emotional states: the weather of a group, whether feeling is being conducted or left to die in private.",
      "Leading Fe moves the room. It is not the same as being kind. Fi can be deeply ethical without performing a mood.",
      "Beta Fe (valued with Ni/Se) often has a dramatic, collective flavor. Alpha Fe (valued with Si/Ne) is more about keeping the atmosphere humane and open. Same element, different quadra neighbors.",
    ],
  },
  Fi: {
    body: [
      "Fi is information about personal bonds and inner valuation: distance, loyalty, whether something feels personally right regardless of the group’s mood.",
      "Leading Fi keeps a private ledger of relations. Suggestive Fi often wants someone else to name who matters.",
      "A frequent mistype is reading any quiet ethics as Fi-leading. EII and ESI both lead with Fi; IEE and SEE have it in ego as creative. IEI’s ethics are Fe, not Fi.",
    ],
  },
};

export function generateStaticParams() {
  return ELEMENTS.map((slug) => ({ slug: slug.toLowerCase() }));
}

function parseElement(slug: string): Element | undefined {
  return ELEMENTS.find((el) => el.toLowerCase() === slug.toLowerCase());
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const code = parseElement(slug);
  const info = code ? ELEMENT_INFO[code] : undefined;
  return { title: info && code ? `${code} · ${info.name}` : "Element" };
}

export default async function ElementPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const code = parseElement(slug);
  const info = code ? ELEMENT_INFO[code] : undefined;
  if (!code || !info) notFound();
  const leads = TIM_LIST.filter((t) => t.leading === code);
  const creatives = TIM_LIST.filter((t) => t.creative === code);

  return (
    <Manuscript kicker="Information element" title={`${code} · ${info.name}`}>
      <p>{info.gist}</p>
      {COPY[code].body.map((p) => (
        <p key={p}>{p}</p>
      ))}
      <p>
        Also called {info.otherNames.join(", ")}. Those nicknames are teaching shorthand, not extra
        elements.
      </p>
      <h2>Where it sits</h2>
      <p>
        Leading in{" "}
        {leads.map((t, i) => (
          <span key={t.code}>
            {i ? ", " : ""}
            <Link href={`/explore/types/${t.code.toLowerCase()}`}>{t.code}</Link>
          </span>
        ))}
        . Creative in{" "}
        {creatives.map((t, i) => (
          <span key={t.code}>
            {i ? ", " : ""}
            <Link href={`/explore/types/${t.code.toLowerCase()}`}>{t.code}</Link>
          </span>
        ))}
        .
      </p>
      <Disclaimer />
    </Manuscript>
  );
}
