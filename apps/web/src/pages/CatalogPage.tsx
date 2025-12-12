import { useQuery } from '@tanstack/react-query';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';

import { apiFetch } from '../api/client';
import type { CategoriesResponse, ProductsListResponse, ProductListItem } from '../api/types';
import { Money } from '../components/Money';
import { Stars } from '../components/Stars';

function setParam(sp: URLSearchParams, key: string, value: string | null) {
  if (!value) sp.delete(key);
  else sp.set(key, value);
}

function ProductCard({ product }: { product: ProductListItem }) {
  return (
    <Link to={`/product/${product.slug}`} className="card">
      <img
        className="cardImage"
        src={product.primaryImageUrl ?? `https://picsum.photos/seed/${product.slug}/900/900`}
        alt={product.name}
        loading="lazy"
      />
      <div className="cardBody">
        <div className="pillRow">
          <span className="badge">{product.category.name}</span>
          <span className="badge">{product.sizes.join(' · ')}</span>
        </div>
        <div style={{ fontWeight: 700 }}>{product.name}</div>
        <div className="muted" style={{ fontSize: 13, lineHeight: 1.35 }}>
          {product.description}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Money priceCents={product.priceCents} currency={product.currency} />
          <Stars value={product.ratingAverage} count={product.ratingCount} />
        </div>
      </div>
    </Link>
  );
}

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get('page') ?? '1');
  const pageSize = Number(searchParams.get('pageSize') ?? '9');

  const productsQueryString = (() => {
    const sp = new URLSearchParams(searchParams);
    if (!sp.get('page')) sp.set('page', String(page));
    if (!sp.get('pageSize')) sp.set('pageSize', String(pageSize));
    return `?${sp.toString()}`;
  })();

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => apiFetch<CategoriesResponse>('/api/categories')
  });

  const productsQuery = useQuery({
    queryKey: ['products', productsQueryString],
    queryFn: () => apiFetch<ProductsListResponse>(`/api/products${productsQueryString}`),
    staleTime: 30_000
  });

  const products = productsQuery.data?.data ?? [];
  const meta = productsQuery.data?.meta;

  const currentCategory = searchParams.get('category');

  return (
    <>
      <Helmet>
        <title>Catalog • Nmiet</title>
        <meta
          name="description"
          content="Browse seeded products with filters (category, price, size, rating), search, and sorting."
        />
      </Helmet>

      <div className="gridLayout">
        <aside className="panel">
          <h2 className="panelTitle">Categories</h2>

          {categoriesQuery.isLoading && <div className="muted">Loading categories…</div>}
          {categoriesQuery.error && (
            <div className="muted">Failed to load categories.</div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button
              className="button buttonSecondary"
              onClick={() => {
                const sp = new URLSearchParams(searchParams);
                sp.delete('category');
                sp.set('page', '1');
                setSearchParams(sp);
              }}
              style={{ justifyContent: 'space-between' }}
            >
              <span>All</span>
              <span className="muted">{meta?.total ?? '—'}</span>
            </button>

            {categoriesQuery.data?.data.map((c) => {
              const selected = currentCategory === c.slug;
              return (
                <button
                  key={c.id}
                  className={`button ${selected ? '' : 'buttonSecondary'}`}
                  onClick={() => {
                    const sp = new URLSearchParams(searchParams);
                    setParam(sp, 'category', c.slug);
                    sp.set('page', '1');
                    setSearchParams(sp);
                  }}
                  style={{ justifyContent: 'space-between' }}
                >
                  <span>{c.name}</span>
                  <span className="muted">{c.productCount}</span>
                </button>
              );
            })}
          </div>

          <div style={{ height: 16 }} />

          <h2 className="panelTitle">Filters</h2>
          <div className="row">
            <div style={{ flex: 1 }}>
              <label className="muted" style={{ fontSize: 12 }}>
                Min price (cents)
              </label>
              <input
                className="input"
                type="number"
                value={searchParams.get('minPrice') ?? ''}
                onChange={(e) => {
                  const sp = new URLSearchParams(searchParams);
                  setParam(sp, 'minPrice', e.target.value);
                  sp.set('page', '1');
                  setSearchParams(sp);
                }}
                placeholder={String(meta?.filterOptions.priceRange.min ?? '')}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label className="muted" style={{ fontSize: 12 }}>
                Max price (cents)
              </label>
              <input
                className="input"
                type="number"
                value={searchParams.get('maxPrice') ?? ''}
                onChange={(e) => {
                  const sp = new URLSearchParams(searchParams);
                  setParam(sp, 'maxPrice', e.target.value);
                  sp.set('page', '1');
                  setSearchParams(sp);
                }}
                placeholder={String(meta?.filterOptions.priceRange.max ?? '')}
              />
            </div>
          </div>

          <div style={{ height: 10 }} />

          <label className="muted" style={{ fontSize: 12 }}>
            Size
          </label>
          <select
            className="select"
            value={searchParams.get('size') ?? ''}
            onChange={(e) => {
              const sp = new URLSearchParams(searchParams);
              setParam(sp, 'size', e.target.value);
              sp.set('page', '1');
              setSearchParams(sp);
            }}
          >
            <option value="">Any</option>
            {(meta?.filterOptions.sizes ?? []).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <div style={{ height: 10 }} />

          <label className="muted" style={{ fontSize: 12 }}>
            Min rating
          </label>
          <select
            className="select"
            value={searchParams.get('minRating') ?? ''}
            onChange={(e) => {
              const sp = new URLSearchParams(searchParams);
              setParam(sp, 'minRating', e.target.value);
              sp.set('page', '1');
              setSearchParams(sp);
            }}
          >
            <option value="">Any</option>
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={String(r)}>
                {r}+
              </option>
            ))}
          </select>

          <div style={{ height: 14 }} />

          <button
            className="button buttonSecondary"
            onClick={() => {
              setSearchParams({});
            }}
          >
            Clear all
          </button>
        </aside>

        <section>
          <div className="panel" style={{ marginBottom: 14 }}>
            <div className="topControls">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  const q = (formData.get('q') as string) ?? '';
                  const sp = new URLSearchParams(searchParams);
                  setParam(sp, 'q', q.trim());
                  sp.set('page', '1');
                  setSearchParams(sp);
                }}
                style={{ display: 'flex', gap: 10, flex: 1, minWidth: 240 }}
              >
                <input
                  className="input"
                  name="q"
                  placeholder="Search products…"
                  defaultValue={searchParams.get('q') ?? ''}
                />
                <button className="button" type="submit">
                  Search
                </button>
              </form>

              <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                <select
                  className="select"
                  value={searchParams.get('sort') ?? ''}
                  onChange={(e) => {
                    const sp = new URLSearchParams(searchParams);
                    setParam(sp, 'sort', e.target.value);
                    sp.set('page', '1');
                    setSearchParams(sp);
                  }}
                >
                  <option value="">Sort: newest</option>
                  <option value="price_asc">Price: low → high</option>
                  <option value="price_desc">Price: high → low</option>
                  <option value="rating_desc">Rating: high → low</option>
                </select>

                <select
                  className="select"
                  value={String(pageSize)}
                  onChange={(e) => {
                    const sp = new URLSearchParams(searchParams);
                    sp.set('pageSize', e.target.value);
                    sp.set('page', '1');
                    setSearchParams(sp);
                  }}
                >
                  {[6, 9, 12].map((n) => (
                    <option key={n} value={String(n)}>
                      {n} / page
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12 }}>
              <div className="muted">
                {productsQuery.isLoading
                  ? 'Loading products…'
                  : meta
                    ? `${meta.total} items`
                    : ''}
              </div>
              {meta && (
                <div className="muted">
                  Page {meta.page} / {Math.max(meta.totalPages, 1)}
                </div>
              )}
            </div>
          </div>

          {productsQuery.isError && (
            <div className="panel">
              <div style={{ fontWeight: 700 }}>Could not load products.</div>
              <div className="muted">Try refreshing or adjusting filters.</div>
            </div>
          )}

          {productsQuery.isLoading ? (
            <div className="productsGrid">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="card" style={{ opacity: 0.7 }}>
                  <div className="cardImage" />
                  <div className="cardBody">
                    <div className="muted">Loading…</div>
                  </div>
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="panel">
              <div style={{ fontWeight: 700 }}>No results</div>
              <div className="muted">Try widening your filters or changing the search query.</div>
            </div>
          ) : (
            <div className="productsGrid">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}

          {meta && meta.totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 16 }}>
              <button
                className="button buttonSecondary"
                disabled={meta.page <= 1}
                onClick={() => {
                  const sp = new URLSearchParams(searchParams);
                  sp.set('page', String(Math.max(1, meta.page - 1)));
                  setSearchParams(sp);
                }}
              >
                Prev
              </button>
              <button
                className="button buttonSecondary"
                disabled={meta.page >= meta.totalPages}
                onClick={() => {
                  const sp = new URLSearchParams(searchParams);
                  sp.set('page', String(Math.min(meta.totalPages, meta.page + 1)));
                  setSearchParams(sp);
                }}
              >
                Next
              </button>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
