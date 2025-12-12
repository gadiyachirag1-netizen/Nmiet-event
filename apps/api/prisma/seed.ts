import { PrismaClient, ReviewStatus } from '@prisma/client';

const prisma = new PrismaClient();

type SeedProduct = {
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  categorySlug: string;
  imageSeeds: Array<{ url: string; alt?: string }>;
  inventory: Array<{ size: string; quantity: number }>;
  reviews: Array<{ authorName: string; rating: number; title?: string; body: string; status?: ReviewStatus }>;
};

const categories = [
  {
    slug: 'mens',
    name: "Men's",
    description: 'Everyday essentials and statement pieces for men.'
  },
  {
    slug: 'womens',
    name: "Women's",
    description: 'New season styles designed to move with you.'
  },
  {
    slug: 'accessories',
    name: 'Accessories',
    description: 'Bags, hats, and extras that complete the fit.'
  }
];

const products: SeedProduct[] = [
  {
    slug: 'classic-tee-black',
    name: 'Classic Tee – Black',
    description: 'Soft combed cotton tee with a clean silhouette and durable stitching.',
    priceCents: 1999,
    categorySlug: 'mens',
    imageSeeds: [
      { url: 'https://picsum.photos/seed/classic-tee-black/900/900', alt: 'Classic Tee in black' },
      { url: 'https://picsum.photos/seed/classic-tee-black-2/900/900', alt: 'Classic Tee detail' }
    ],
    inventory: [
      { size: 'S', quantity: 12 },
      { size: 'M', quantity: 18 },
      { size: 'L', quantity: 9 },
      { size: 'XL', quantity: 4 }
    ],
    reviews: [
      { authorName: 'Aman', rating: 5, title: 'Perfect fit', body: 'The fabric feels premium and it fits true to size.', status: ReviewStatus.APPROVED },
      { authorName: 'Rahul', rating: 4, title: 'Great everyday tee', body: 'Comfortable and holds up after washing.', status: ReviewStatus.APPROVED }
    ]
  },
  {
    slug: 'linen-overshirt-sand',
    name: 'Linen Overshirt – Sand',
    description: 'Breathable linen overshirt for layering in warm weather.',
    priceCents: 5499,
    categorySlug: 'mens',
    imageSeeds: [
      { url: 'https://picsum.photos/seed/linen-overshirt-sand/900/900', alt: 'Linen overshirt in sand' },
      { url: 'https://picsum.photos/seed/linen-overshirt-sand-2/900/900' }
    ],
    inventory: [
      { size: 'S', quantity: 3 },
      { size: 'M', quantity: 6 },
      { size: 'L', quantity: 5 }
    ],
    reviews: [
      { authorName: 'Neha', rating: 5, title: 'Lightweight', body: 'Perfect for evenings. Love the texture.', status: ReviewStatus.APPROVED }
    ]
  },
  {
    slug: 'everyday-hoodie-graphite',
    name: 'Everyday Hoodie – Graphite',
    description: 'Midweight fleece hoodie with a roomy kangaroo pocket.',
    priceCents: 4499,
    categorySlug: 'mens',
    imageSeeds: [
      { url: 'https://picsum.photos/seed/everyday-hoodie-graphite/900/900', alt: 'Graphite hoodie' },
      { url: 'https://picsum.photos/seed/everyday-hoodie-graphite-2/900/900' }
    ],
    inventory: [
      { size: 'M', quantity: 14 },
      { size: 'L', quantity: 11 },
      { size: 'XL', quantity: 7 }
    ],
    reviews: [
      { authorName: 'Sara', rating: 4, title: 'Cozy', body: 'Warm and soft. Sleeves run slightly long for me.', status: ReviewStatus.APPROVED }
    ]
  },
  {
    slug: 'wrap-dress-emerald',
    name: 'Wrap Dress – Emerald',
    description: 'Flowy wrap dress with adjustable tie waist and subtle sheen.',
    priceCents: 6999,
    categorySlug: 'womens',
    imageSeeds: [
      { url: 'https://picsum.photos/seed/wrap-dress-emerald/900/900', alt: 'Emerald wrap dress' },
      { url: 'https://picsum.photos/seed/wrap-dress-emerald-2/900/900' }
    ],
    inventory: [
      { size: 'XS', quantity: 6 },
      { size: 'S', quantity: 8 },
      { size: 'M', quantity: 4 },
      { size: 'L', quantity: 2 }
    ],
    reviews: [
      { authorName: 'Priya', rating: 5, title: 'Stunning color', body: 'Looks even better in person. Great for events.', status: ReviewStatus.APPROVED },
      { authorName: 'Isha', rating: 3, title: 'Nice but delicate', body: 'Pretty fabric, but be careful with accessories.', status: ReviewStatus.APPROVED }
    ]
  },
  {
    slug: 'ribbed-knit-top-cream',
    name: 'Ribbed Knit Top – Cream',
    description: 'Soft rib-knit top that pairs with everything from denim to skirts.',
    priceCents: 2799,
    categorySlug: 'womens',
    imageSeeds: [
      { url: 'https://picsum.photos/seed/ribbed-knit-top-cream/900/900', alt: 'Cream ribbed knit top' }
    ],
    inventory: [
      { size: 'XS', quantity: 10 },
      { size: 'S', quantity: 14 },
      { size: 'M', quantity: 9 },
      { size: 'L', quantity: 5 }
    ],
    reviews: [
      { authorName: 'Meera', rating: 4, title: 'Very versatile', body: 'Nice thickness and not see-through.', status: ReviewStatus.APPROVED }
    ]
  },
  {
    slug: 'wide-leg-trouser-navy',
    name: 'Wide Leg Trouser – Navy',
    description: 'Tailored wide leg trouser with a comfortable high waist.',
    priceCents: 5999,
    categorySlug: 'womens',
    imageSeeds: [
      { url: 'https://picsum.photos/seed/wide-leg-trouser-navy/900/900', alt: 'Navy wide leg trouser' }
    ],
    inventory: [
      { size: 'XS', quantity: 3 },
      { size: 'S', quantity: 6 },
      { size: 'M', quantity: 7 },
      { size: 'L', quantity: 3 }
    ],
    reviews: [
      { authorName: 'Dia', rating: 5, title: 'Love the cut', body: 'Sits well and drapes beautifully.', status: ReviewStatus.APPROVED }
    ]
  },
  {
    slug: 'canvas-tote-olive',
    name: 'Canvas Tote – Olive',
    description: 'Durable canvas tote with internal pocket. Built for daily carry.',
    priceCents: 1899,
    categorySlug: 'accessories',
    imageSeeds: [
      { url: 'https://picsum.photos/seed/canvas-tote-olive/900/900', alt: 'Olive canvas tote' },
      { url: 'https://picsum.photos/seed/canvas-tote-olive-2/900/900' }
    ],
    inventory: [
      { size: 'ONE', quantity: 20 }
    ],
    reviews: [
      { authorName: 'Karan', rating: 5, title: 'Sturdy', body: 'Carries my laptop and gym stuff easily.', status: ReviewStatus.APPROVED }
    ]
  },
  {
    slug: 'minimal-cap-stone',
    name: 'Minimal Cap – Stone',
    description: 'Unstructured cap with adjustable strap and embroidered logo.',
    priceCents: 1299,
    categorySlug: 'accessories',
    imageSeeds: [
      { url: 'https://picsum.photos/seed/minimal-cap-stone/900/900', alt: 'Stone cap' }
    ],
    inventory: [
      { size: 'ONE', quantity: 15 }
    ],
    reviews: [
      { authorName: 'Riya', rating: 4, title: 'Nice shape', body: 'Sits well and the color goes with anything.', status: ReviewStatus.APPROVED }
    ]
  },
  {
    slug: 'leather-belt-espresso',
    name: 'Leather Belt – Espresso',
    description: 'Genuine leather belt with matte buckle and edge stitching.',
    priceCents: 2499,
    categorySlug: 'accessories',
    imageSeeds: [
      { url: 'https://picsum.photos/seed/leather-belt-espresso/900/900', alt: 'Espresso leather belt' }
    ],
    inventory: [
      { size: 'S', quantity: 7 },
      { size: 'M', quantity: 10 },
      { size: 'L', quantity: 6 }
    ],
    reviews: [
      { authorName: 'Vikram', rating: 5, title: 'Excellent quality', body: 'Looks premium and the buckle is solid.', status: ReviewStatus.APPROVED },
      { authorName: 'Anya', rating: 2, title: 'Arrived scratched', body: 'Loved the belt but mine had a small scratch. Hopefully replaced.', status: ReviewStatus.PENDING }
    ]
  }
];

async function main() {
  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {
        name: category.name,
        description: category.description
      },
      create: category
    });
  }

  const categoryBySlug = new Map(
    (await prisma.category.findMany()).map((c) => [c.slug, c])
  );

  for (const product of products) {
    const category = categoryBySlug.get(product.categorySlug);
    if (!category) continue;

    const created = await prisma.product.upsert({
      where: { slug: product.slug },
      update: {
        name: product.name,
        description: product.description,
        priceCents: product.priceCents,
        categoryId: category.id
      },
      create: {
        slug: product.slug,
        name: product.name,
        description: product.description,
        priceCents: product.priceCents,
        categoryId: category.id
      }
    });

    await prisma.productImage.deleteMany({ where: { productId: created.id } });
    await prisma.inventory.deleteMany({ where: { productId: created.id } });
    await prisma.review.deleteMany({ where: { productId: created.id } });

    await prisma.productImage.createMany({
      data: product.imageSeeds.map((img, index) => ({
        productId: created.id,
        url: img.url,
        alt: img.alt,
        sortOrder: index
      }))
    });

    await prisma.inventory.createMany({
      data: product.inventory.map((inv) => ({
        productId: created.id,
        size: inv.size,
        quantity: inv.quantity
      }))
    });

    await prisma.review.createMany({
      data: product.reviews.map((r) => ({
        productId: created.id,
        authorName: r.authorName,
        rating: r.rating,
        title: r.title,
        body: r.body,
        status: r.status ?? ReviewStatus.PENDING
      }))
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
