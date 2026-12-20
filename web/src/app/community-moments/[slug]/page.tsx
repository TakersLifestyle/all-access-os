import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { adminDb } from "@/lib/firebase-admin";
import AlbumPage from "@/app/memories/[albumId]/page";

const SITE = "https://allaccesswinnipeg.ca";

async function getAlbum(slug: string) {
  const snap = await adminDb().collection("memoryAlbums").doc(slug).get();
  if (!snap.exists) return null;
  const data = snap.data()!;
  if (data.status !== "active" || data.slug !== slug) return null;
  return data;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const album = await getAlbum(slug);
  if (!album) return { title: "Community Moments | ALL ACCESS Winnipeg" };

  const url = `${SITE}/community-moments/${slug}`;
  const title: string = album.seoTitle ?? `${album.title} | Community Moments | ALL ACCESS WINNIPEG`;
  const description: string = album.seoDescription ?? album.description ?? "";
  const image = `${SITE}/api/memories/cover?albumId=${encodeURIComponent(slug)}&size=hero&v=1`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: "ALL ACCESS Winnipeg",
      locale: "en_CA",
      type: "website",
      images: [{ url: image, width: 1200, alt: `${album.title} — Community Moments` }],
    },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function CommunityMomentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!(await getAlbum(slug))) notFound();
  return <AlbumPage />;
}
