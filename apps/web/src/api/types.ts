export type Category = {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  productCount: number;
};

export type FilterOptions = {
  categories: Array<{ id: string; slug: string; name: string }>;
  sizes: string[];
  priceRange: { min: number; max: number };
  ratingRange: { min: number; max: number };
};

export type ProductListItem = {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  currency: string;
  category: { id: string; slug: string; name: string };
  primaryImageUrl: string | null;
  sizes: string[];
  ratingAverage: number;
  ratingCount: number;
};

export type ProductsListResponse = {
  data: ProductListItem[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    applied: Record<string, unknown>;
    sort: string;
    filterOptions: FilterOptions;
  };
};

export type Review = {
  id: string;
  authorName: string;
  rating: number;
  title?: string | null;
  body: string;
  createdAt: string;
  status?: 'PENDING' | 'APPROVED' | 'REJECTED';
  localOnly?: boolean;
};

export type ProductDetail = {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  currency: string;
  category: { id: string; slug: string; name: string };
  images: Array<{ id: string; url: string; alt?: string | null; sortOrder: number }>;
  inventory: Array<{ size: string; quantity: number }>;
  ratingAverage: number;
  ratingCount: number;
  reviews: Review[];
  related: Array<{
    id: string;
    slug: string;
    name: string;
    priceCents: number;
    currency: string;
    primaryImageUrl: string | null;
    ratingAverage: number;
    ratingCount: number;
  }>;
};

export type ProductDetailResponse = { data: ProductDetail };

export type CategoriesResponse = { data: Category[] };

export type CreateReviewInput = {
  authorName: string;
  rating: number;
  title?: string;
  body: string;
};

export type CreateReviewResponse = {
  data: {
    id: string;
    authorName: string;
    rating: number;
    title?: string | null;
    body: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    createdAt: string;
  };
};
