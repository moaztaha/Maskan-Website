import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PropertyDetails } from "@/components/property/PropertyDetails";
import { PropertyUnavailable } from "@/components/property/PropertyUnavailable";
import { getPropertyBySlug, getSimilarProperties } from "@/server/queries/properties";
import { PropertyDetailsSkeleton } from "@/components/ui/LoadingSkeletons";
import { Metadata } from "next";




export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;

  const property = await getPropertyBySlug(slug);

  if (!property) {
    return {
      title: "Property Not Found | Maskan",
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  const title = `${property.title} | Maskan`;

  const description =
    property.description
      ?.replace(/\s+/g, " ")
      .trim()
      .slice(0, 160) ||
    "Discover property details, pricing, location, and more with Maskan.";

  const coverImage = property.images.find(
    (image) => image.isCover
  )?.url;

  return {
    title,
    description,

    alternates: {
      canonical: `/properties/${property.slug}`,
    },

    openGraph: {
      title,
      description,
      type: "website",
      url: `/properties/${property.slug}`,
      images: coverImage ? [{ url: coverImage }] : [],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: coverImage ? [coverImage] : [],
    },
  };
}



export default function PropertyDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<PropertyDetailsSkeleton />}>
      <PropertyDetailsContent params={params} />
    </Suspense>
  );
}

type Props = {
  params: Promise<{ slug: string }>;
};



async function PropertyDetailsContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const property = await getPropertyBySlug(slug);

  if (!property) notFound();

  if (property.status === "SOLD") {
    const similar = await getSimilarProperties(property, 6);
    return <PropertyUnavailable property={property} similar={similar} />;
  }

  const similar = await getSimilarProperties(property, 3);
  return <PropertyDetails property={property} similar={similar} />;
}
