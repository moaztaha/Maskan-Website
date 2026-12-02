import "server-only";
import { prisma } from "@/server/db/prisma";
import { Prisma } from "@prisma/client";
import type {
  LandingStats,
  Amenity,
  PaginatedResult,
  Property,
  PropertyFilters,
  Area,
} from "@/types/property";
import { cache } from "react";


const propertyInclude = {
  area: {
    include: {
      city: {
        include: {
          governorate: true,
        },
      },
    },
  },
  images: {
    orderBy: {
      position: "asc",
    },
  },
  amenities: true,
} satisfies Prisma.PropertyInclude;

type PropertyWithRelations = Prisma.PropertyGetPayload<{
  include: typeof propertyInclude;
}>;


export async function getAmenities(): Promise<Amenity[]> {
  return prisma.amenity.findMany({
    select: {
      id: true,
      slug: true,
      name: true,
      icon: true,
    },
    orderBy: {
      name: "asc",
    },
  });
}

export async function getAdminProperties({
  page = 1,
  pageSize = 10,
  search,
  status,
  type,
  sort = "newest",
}: {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: "DRAFT" | "PUBLISHED" | "SOLD";
  type?: "APARTMENT" | "VILLA" | "DUPLEX" | "LAND" | "SHOP" | "OFFICE" | "CHALET";
  sort?: "newest" | "price_asc" | "price_desc";
} = {}) {
  const safePage = Math.max(1, page);
  const safePageSize = Math.min(100, Math.max(1, pageSize));
  const where: Prisma.PropertyWhereInput = {
    ...(status ? { status } : {}),
    ...(type ? { type } : {}),
    ...(search?.trim() ? { OR: [
      { title: { contains: search.trim(), mode: "insensitive" } },
      { area: { name: { contains: search.trim(), mode: "insensitive" } } },
      { area: { city: { name: { contains: search.trim(), mode: "insensitive" } } } },
    ] } : {}),
  };
  const orderBy: Prisma.PropertyOrderByWithRelationInput = sort === "price_asc"
    ? { price: "asc" }
    : sort === "price_desc" ? { price: "desc" } : { createdAt: "desc" };
  const [items, total] = await Promise.all([
    prisma.property.findMany({
    where,
    orderBy,
    skip: (safePage - 1) * safePageSize,
    take: safePageSize,
    include: {
      area: { include: { city: { include: { governorate: true } } } },
      images: { orderBy: { position: "asc" } },
    },
  }),
    prisma.property.count({ where }),
  ]);
  return { items, total, page: safePage, pageSize: safePageSize };
}

export async function getAdminPropertyById(id: string) {
  return prisma.property.findUnique({
    where: { id },
    include: {
      area: { include: { city: { include: { governorate: true } } } },
      images: { orderBy: { position: "asc" } },
      amenities: true,
    },
  });
}

export async function getProperties(
  filters: PropertyFilters = {},
): Promise<PaginatedResult<Property>> {
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(100, Math.max(1, filters.pageSize ?? 12));


  const where: Prisma.PropertyWhereInput = {
    status: "PUBLISHED",

    ...(filters.purpose && {
      purpose: filters.purpose,
    }),

    ...(filters.type && {
      type: filters.type,
    }),

    ...(filters.citySlug || filters.areaSlug
      ? {
        area: {
          ...(filters.citySlug && {
            city: {
              slug: filters.citySlug,
            },
          }),
          ...(filters.areaSlug && {
            slug: filters.areaSlug,
          }),
        },
      }
      : {}),

    ...(filters.minPrice !== undefined || filters.maxPrice !== undefined
      ? {
        price: {
          ...(filters.minPrice !== undefined && {
            gte: filters.minPrice,
          }),
          ...(filters.maxPrice !== undefined && {
            lte: filters.maxPrice,
          }),
        },
      }
      : {}),

    ...(filters.minArea !== undefined || filters.maxArea !== undefined
      ? {
        areaSqm: {
          ...(filters.minArea !== undefined && {
            gte: filters.minArea,
          }),
          ...(filters.maxArea !== undefined && {
            lte: filters.maxArea,
          }),
        },
      }
      : {}),

    ...(filters.bedrooms !== undefined && {
      bedrooms: {
        gte: filters.bedrooms,
      },
    }),

    ...(filters.bathrooms !== undefined && {
      bathrooms: {
        gte: filters.bathrooms,
      },
    }),

    ...(filters.amenities && filters.amenities.length > 0
      ? {
        AND: filters.amenities.map((slug) => ({
          amenities: {
            some: { slug },
          },
        })),
      }
      : {}),
  };

  const orderBy: Prisma.PropertyOrderByWithRelationInput =
    filters.sort === "price_asc"
      ? { price: "asc" }
      : filters.sort === "price_desc"
        ? { price: "desc" }
        : filters.sort === "area"
          ? { areaSqm: "desc" }
          : { createdAt: "desc" };


  const [properties, total] = await Promise.all([
    prisma.property.findMany({
      where,
      orderBy,
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: propertyInclude,
    }),

    prisma.property.count({
      where,
    }),
  ]);

  return {
    items: properties.map(mapProperty),
    total,
    page,
    pageSize,
  };




}

function mapProperty(property: PropertyWithRelations): Property {
  return {
    ...property,
    price: Number(property.price),
    areaSqm: property.areaSqm ?? undefined,
    bedrooms: property.bedrooms ?? undefined,
    bathrooms: property.bathrooms ?? undefined,
    floor: property.floor ?? undefined,
    finishing: property.finishing ?? undefined,
    yearBuilt: property.yearBuilt ?? undefined,
    addressDetails: property.addressDetails ?? undefined,
    latitude: property.latitude ?? undefined,
    longitude: property.longitude ?? undefined,
    city: property.area.city,
    area: {
      ...property.area,
      description: property.area.description ?? undefined,
      faqs: property.area.faqs as Area["faqs"],
      city: {
        ...property.area.city,
        governorate: property.area.city.governorate,
      },
    },
    images: property.images,
    amenities: property.amenities,
  };
}

export const getPropertyBySlug = cache(
  async (slug: string): Promise<Property | null> => {
    const property = await prisma.property.findFirst({
      where: {
        slug,
        status: {
          in: ["PUBLISHED", "SOLD"],
        },
      },
      include: {
        area: {
          include: {
            city: {
              include: {
                governorate: true,
              },
            },
          },
        },
        images: {
          orderBy: {
            position: "asc",
          },
        },
        amenities: true,
      },
    });

    if (!property) return null;

    return mapProperty(property);
  },
);

export async function getFeaturedProperties(
  limit = 8,
): Promise<Property[]> {
  const properties = await prisma.property.findMany({
    where: {
      status: "PUBLISHED",
      isFeatured: true,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: Math.max(0, limit),
    include: {
      area: {
        include: {
          city: {
            include: {
              governorate: true,
            },
          },
        },
      },
      images: {
        orderBy: {
          position: "asc",
        },
      },
      amenities: true,
    },
  });

  return properties.map(mapProperty);
}

export async function getLatestProperties(
  limit = 8,
): Promise<Property[]> {
  const properties = await prisma.property.findMany({
    where: {
      status: "PUBLISHED",
    },
    orderBy: {
      createdAt: "desc",
    },
    take: Math.max(0, limit),
    include: {
      area: {
        include: {
          city: {
            include: {
              governorate: true,
            },
          },
        },
      },
      images: {
        orderBy: {
          position: "asc",
        },
      },
      amenities: true,
    },
  });

  return properties.map(mapProperty);
}

export async function getSimilarProperties(
  property: Property,
  limit = 4,
): Promise<Property[]> {
  const properties = await prisma.property.findMany({
    where: {
      status: "PUBLISHED",
      id: {
        not: property.id,
      },
      OR: [
        { areaId: property.areaId },
        { cityId: property.cityId },
      ],
    },
    orderBy: {
      createdAt: "desc",
    },
    take: Math.max(0, limit),
    include: {
      area: {
        include: {
          city: {
            include: {
              governorate: true,
            },
          },
        },
      },
      images: {
        orderBy: {
          position: "asc",
        },
      },
      amenities: true,
    },
  });

  return properties.map(mapProperty);
}

export async function getLandingStats(
  citySlug: string,
  areaSlug?: string,
): Promise<LandingStats> {
  const sales = await prisma.property.findMany({
    where: {
      status: "PUBLISHED",
      purpose: "SALE",
      area: {
        city: {
          slug: citySlug,
        },
        ...(areaSlug
          ? {
            slug: areaSlug,
          }
          : {}),
      },
    },
    select: {
      price: true,
      areaSqm: true,
    },
  });

  let measuredPropertyCount = 0;
  const sumPerSqm = sales.reduce((sum, property) => {
    if (property.areaSqm === null || property.areaSqm <= 0) return sum;
    measuredPropertyCount += 1;
    return sum + Number(property.price) / property.areaSqm;
  }, 0);

  return {
    totalCount: sales.length,
    averagePricePerSqm: measuredPropertyCount
      ? Math.round(sumPerSqm / measuredPropertyCount)
      : 0,
  };
}
