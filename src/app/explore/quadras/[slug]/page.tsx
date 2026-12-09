import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { QUADRA_INFO, QUADRAS, TIMS, type Quadra } from "@socion/domain";
import { Manuscript } from "@/components/manuscript";
import { Disclaimer } from "@/components/disclaimer";

const MORE: Record<Quadra, string[]> = {
  alpha: [
    "Alpha treats ideas as toys and the atmosphere as something to keep humane. Debate is often sport; force is usually unwelcome.",
    "ILE and LII hold the Ne/Ti axis; SEI and ESE hold Si/Fe. Dual pairs inside the quadra are ILE–SEI and LII–ESE.",
    "Later schools sometimes romanticize Alpha as “childlike.” Classical Model A only says these four elements are valued.",
  ],
  beta: [
    "Beta treats life as a drama with sides: hierarchy, timing, and collective feeling matter. Rules are supposed to mean something in time.",
    "SLE and LSI hold Se/Ti; IEI and EIE hold Ni/Fe. Duals: SLE–IEI, LSI–EIE.",
    "Gulenko’s SHS portraits of Beta are more martial and theatrical than Augusta’s functions require. We keep the functions, not the costume.",
  ],
  gamma: [
    "Gamma treats impact, personal loyalty, long-range outcomes, and useful effect as serious. Bonds and profits can both be real.",
    "SEE and ESI hold Se/Fi; ILI and LIE hold Ni/Te. Duals: SEE–ILI, ESI–LIE.",
    "Internet Gamma is often reduced to “capitalism.” Te and Fi here are information channels, not a political party.",
  ],
  delta: [
    "Delta treats human potential, personal ethics, sustainable comfort, and competent work as the point. Life should be decent and improvable.",
    "IEE and EII hold Ne/Fi; SLI and LSE hold Si/Te. Duals: IEE–SLI, EII–LSE.",
    "Delta is not “the nice quadra.” Conflict still exists; it just values different weapons than Beta.",
  ],
};

export function generateStaticParams() {
  return QUADRAS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const info = QUADRA_INFO[slug as Quadra];
  return { title: info ? `${info.name} quadra` : "Quadra" };
}

export default async function QuadraPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const info = QUADRA_INFO[slug as Quadra];
  if (!info) notFound();

  return (
    <Manuscript kicker="Quadra" title={info.name}>
      <p>{info.values}</p>
      {MORE[slug as Quadra].map((p) => (
        <p key={p}>{p}</p>
      ))}
      <h2>Types</h2>
      <ul>
        {info.types.map((code) => (
          <li key={code}>
            <Link href={`/explore/types/${code.toLowerCase()}`}>
              {code} · {TIMS[code].western} · {TIMS[code].name}
            </Link>
          </li>
        ))}
      </ul>
      <p>
        Valued elements:{" "}
        {info.elements.map((el, i) => (
          <span key={el}>
            {i ? ", " : ""}
            <Link href={`/explore/elements/${el.toLowerCase()}`}>{el}</Link>
          </span>
        ))}
        .
      </p>
      <Disclaimer />
    </Manuscript>
  );
}
