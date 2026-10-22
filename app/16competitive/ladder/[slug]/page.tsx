import type { Metadata } from "next";
import { SITE_URL } from "../../../site-url";
import { LadderRedirect } from "./redirect-client";

type Params = Promise<{ slug: string }>;

type PublicRankedLadder = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  rewardText: string | null;
  startsAt: string;
  endsAt: string;
  minimumGames: number;
  publicFrom: string;
  publicUntil: string;
};

type FeaturedRankedLadder = {
  generatedAt: string;
  refreshAt: string;
  ladder: PublicRankedLadder | null;
  entries: unknown[];
};

async function getActiveLadder(slug: string): Promise<PublicRankedLadder | null> {
  try {
    const response = await fetch(
      "https://16competitive.papamo.dev/leaderboard/featured-ladder",
      { next: { revalidate: 60 } },
    );
    if (!response.ok) return null;

    const payload = (await response.json()) as FeaturedRankedLadder;
    const ladder = payload?.ladder;
    if (!ladder || ladder.slug !== slug) return null;

    const now = Date.now();
    const publicFrom = new Date(ladder.publicFrom).getTime();
    const publicUntil = new Date(ladder.publicUntil).getTime();
    if (
      !Number.isFinite(publicFrom) ||
      !Number.isFinite(publicUntil) ||
      now < publicFrom ||
      now >= publicUntil
    ) {
      return null;
    }

    return ladder;
  } catch {
    return null;
  }
}

function formatEndDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "the end of the ladder";
  return new Intl.DateTimeFormat("en", {
    timeZone: "UTC",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

function ladderDescription(ladder: PublicRankedLadder): string {
  const reward = ladder.rewardText ? `${ladder.rewardText}. ` : "";
  const description =
    ladder.description?.trim() ||
    `Reach the highest MMR after at least ${ladder.minimumGames} ranked games.`;
  return `${reward}${description} Ends ${formatEndDate(ladder.endsAt)}.`;
}

export async function generateMetadata({
  params,
}: {
  params: Params;
}): Promise<Metadata> {
  const { slug } = await params;
  const ladder = await getActiveLadder(slug);

  if (!ladder) {
    return {
      title: "1.6 Competitive",
      description: "Modern Counter-Strike 1.6 matchmaking.",
      alternates: { canonical: "/16competitive" },
      robots: { index: false, follow: true },
    };
  }

  const title = ladder.rewardText
    ? `${ladder.rewardText} · ${ladder.title}`
    : ladder.title;
  const description = ladderDescription(ladder);
  const ogParams = new URLSearchParams({
    eyebrow: "Live Ranked Challenge",
    title,
    subtitle: description,
  });
  const imageUrl = `/16competitive/og?${ogParams.toString()}`;
  const shareUrl = `${SITE_URL}/16competitive/ladder/${encodeURIComponent(ladder.slug)}`;

  return {
    title: `${title} | 1.6 Competitive`,
    description,
    alternates: { canonical: "/16competitive" },
    robots: { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: shareUrl,
      type: "website",
      siteName: "1.6 Competitive",
      images: [{ url: imageUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function LadderSharePage({
  params,
}: {
  params: Params;
}) {
  await params;
  return <LadderRedirect />;
}
