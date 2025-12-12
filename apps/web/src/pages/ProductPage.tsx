import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useParams } from 'react-router-dom';

import { apiFetch } from '../api/client';
import type { CreateReviewInput, CreateReviewResponse, ProductDetailResponse, Review } from '../api/types';
import { Money } from '../components/Money';
import { Stars } from '../components/Stars';

function formatDate(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.valueOf()) ? iso : d.toLocaleDateString();
}

export function ProductPage() {
  const { slug } = useParams();
  const queryClient = useQueryClient();

  const productQuery = useQuery({
    queryKey: ['product', slug],
    queryFn: () => apiFetch<ProductDetailResponse>(`/api/products/${slug}`),
    enabled: Boolean(slug),
    staleTime: 20_000
  });

  const product = productQuery.data?.data;

  const [activeImage, setActiveImage] = useState(0);
  const [localReviews, setLocalReviews] = useState<Review[]>([]);

  const combinedReviews = useMemo(() => {
    const server = product?.reviews ?? [];
    return [...localReviews, ...server];
  }, [localReviews, product?.reviews]);

  const createReview = useMutation({
    mutationFn: (input: CreateReviewInput) =>
      apiFetch<CreateReviewResponse>(`/api/products/${slug}/reviews`, {
        method: 'POST',
        body: JSON.stringify(input)
      }),
    onMutate: async (input) => {
      const optimistic: Review = {
        id: `local-${Date.now()}`,
        authorName: input.authorName,
        rating: input.rating,
        title: input.title,
        body: input.body,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
        localOnly: true
      };

      setLocalReviews((prev) => [optimistic, ...prev]);
      return { optimisticId: optimistic.id };
    },
    onSuccess: (res, _input, ctx) => {
      setLocalReviews((prev) => prev.filter((r) => r.id !== ctx?.optimisticId));

      const created = res.data;
      if (created.status !== 'APPROVED') {
        setLocalReviews((prev) => [
          {
            id: created.id,
            authorName: created.authorName,
            rating: created.rating,
            title: created.title,
            body: created.body,
            status: created.status,
            createdAt: created.createdAt,
            localOnly: true
          },
          ...prev
        ]);
        return;
      }

      queryClient.setQueryData<ProductDetailResponse>(['product', slug], (old) => {
        if (!old) return old;
        return {
          data: {
            ...old.data,
            reviews: [
              {
                id: created.id,
                authorName: created.authorName,
                rating: created.rating,
                title: created.title,
                body: created.body,
                createdAt: created.createdAt
              },
              ...old.data.reviews
            ]
          }
        };
      });

      void queryClient.invalidateQueries({ queryKey: ['product', slug] });
      void queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (_err, _input, ctx) => {
      setLocalReviews((prev) => prev.filter((r) => r.id !== ctx?.optimisticId));
    }
  });

  if (productQuery.isLoading) {
    return (
      <div className="panel">
        <div className="muted">Loading product…</div>
      </div>
    );
  }

  if (productQuery.isError || !product) {
    return (
      <div className="panel">
        <div style={{ fontWeight: 700 }}>Product not found</div>
        <div className="muted">Return to the catalog to pick something else.</div>
        <div style={{ height: 10 }} />
        <Link className="button" to="/catalog">
          Back to catalog
        </Link>
      </div>
    );
  }

  const images = product.images.length
    ? product.images
    : [
        {
          id: 'fallback',
          url: `https://picsum.photos/seed/${product.slug}/900/900`,
          alt: product.name,
          sortOrder: 0
        }
      ];

  const selectedImageUrl = images[Math.min(activeImage, images.length - 1)]?.url;

  return (
    <>
      <Helmet>
        <title>{product.name} • Nmiet</title>
        <meta name="description" content={product.description} />
      </Helmet>

      <div style={{ marginBottom: 14 }}>
        <Link className="muted" to="/catalog">
          ← Back to catalog
        </Link>
      </div>

      <div className="split">
        <div className="panel">
          <div className="gallery">
            <div className="thumbs">
              {images.map((img, idx) => {
                const active = idx === activeImage;
                return (
                  <div
                    key={img.id}
                    className={`thumb ${active ? 'thumbActive' : ''}`}
                    onClick={() => setActiveImage(idx)}
                    role="button"
                    tabIndex={0}
                  >
                    <img src={img.url} alt={img.alt ?? product.name} loading="lazy" />
                  </div>
                );
              })}
            </div>
            <div>
              <img className="mainImage" src={selectedImageUrl} alt={product.name} />
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="pillRow" style={{ marginBottom: 8 }}>
            <span className="badge">{product.category.name}</span>
            <span className="badge">{product.inventory.length} size options</span>
          </div>

          <h1 style={{ marginTop: 0, marginBottom: 8 }}>{product.name}</h1>
          <div className="muted" style={{ lineHeight: 1.45, marginBottom: 12 }}>
            {product.description}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 20, fontWeight: 700 }}>
              <Money priceCents={product.priceCents} currency={product.currency} />
            </div>
            <Stars value={product.ratingAverage} count={product.ratingCount} />
          </div>

          <div style={{ height: 16 }} />

          <h2 className="panelTitle">Inventory</h2>
          <div className="pillRow">
            {product.inventory.map((inv) => (
              <span key={inv.size} className="badge">
                {inv.size} • {inv.quantity > 0 ? `${inv.quantity} in stock` : 'out'}
              </span>
            ))}
          </div>

          <div style={{ height: 18 }} />

          <h2 className="panelTitle">Write a review</h2>
          <ReviewForm
            isSubmitting={createReview.isPending}
            error={createReview.error instanceof Error ? createReview.error.message : null}
            onSubmit={(input) => createReview.mutate(input)}
          />
        </div>
      </div>

      <div style={{ height: 18 }} />

      <div className="split">
        <div className="panel">
          <h2 className="panelTitle">Reviews</h2>
          {combinedReviews.length === 0 ? (
            <div className="muted">No reviews yet. Be the first.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {combinedReviews.map((r) => (
                <div key={r.id} className="reviewCard">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                    <div style={{ fontWeight: 700 }}>{r.authorName}</div>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <Stars value={r.rating} />
                      <span className="muted" style={{ fontSize: 12 }}>
                        {formatDate(r.createdAt)}
                      </span>
                    </div>
                  </div>
                  {r.title && <div style={{ marginTop: 6, fontWeight: 700 }}>{r.title}</div>}
                  <div className="muted" style={{ marginTop: 6, lineHeight: 1.45 }}>
                    {r.body}
                  </div>
                  {r.status && r.status !== 'APPROVED' && (
                    <div style={{ marginTop: 8 }}>
                      <span className="badge">
                        {r.status === 'PENDING'
                          ? 'Pending moderation (visible only to you)'
                          : 'Rejected by moderation'}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="panel">
          <h2 className="panelTitle">Recommended</h2>
          {product.related.length === 0 ? (
            <div className="muted">No related items.</div>
          ) : (
            <div className="productsGrid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
              {product.related.map((p) => (
                <Link key={p.id} to={`/product/${p.slug}`} className="card" style={{ minHeight: 260 }}>
                  <img
                    className="cardImage"
                    src={p.primaryImageUrl ?? `https://picsum.photos/seed/${p.slug}/900/900`}
                    alt={p.name}
                    loading="lazy"
                  />
                  <div className="cardBody">
                    <div style={{ fontWeight: 700 }}>{p.name}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Money priceCents={p.priceCents} currency={p.currency} />
                      <Stars value={p.ratingAverage} count={p.ratingCount} />
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function ReviewForm({
  isSubmitting,
  error,
  onSubmit
}: {
  isSubmitting: boolean;
  error: string | null;
  onSubmit: (input: CreateReviewInput) => void;
}) {
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const canSubmit = authorName.trim().length >= 2 && body.trim().length >= 20 && rating >= 1 && rating <= 5;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!canSubmit) return;
        onSubmit({ authorName: authorName.trim(), rating, title: title.trim() || undefined, body: body.trim() });
        setTitle('');
        setBody('');
      }}
      style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
    >
      <div className="row">
        <div style={{ flex: 1 }}>
          <label className="muted" style={{ fontSize: 12 }}>
            Your name
          </label>
          <input className="input" value={authorName} onChange={(e) => setAuthorName(e.target.value)} />
        </div>
        <div style={{ width: 180 }}>
          <label className="muted" style={{ fontSize: 12 }}>
            Rating
          </label>
          <select className="select" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="muted" style={{ fontSize: 12 }}>
          Title (optional)
        </label>
        <input className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
      </div>

      <div>
        <label className="muted" style={{ fontSize: 12 }}>
          Review
        </label>
        <textarea className="textarea" value={body} onChange={(e) => setBody(e.target.value)} />
      </div>

      {error && <div className="muted">{error}</div>}

      <button className="button" type="submit" disabled={!canSubmit || isSubmitting}>
        {isSubmitting ? 'Submitting…' : 'Submit review'}
      </button>

      <div className="muted" style={{ fontSize: 12, lineHeight: 1.4 }}>
        Low ratings, very short reviews, or messages containing links may be held for moderation.
      </div>
    </form>
  );
}
