import { useEffect, useState } from 'react';
import client from '../api/client';
import { Product } from '../types';
import { useCartStore } from '../store/cartStore';
import styles from './ProductsPage.module.css';

function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState<string | null>(null);
  const { addToCart, fetchCart } = useCartStore();

  useEffect(() => {
    loadProducts();
    fetchCart();
  }, [fetchCart]);

  const loadProducts = async () => {
    try {
      const response = await client.get('/products');
      setProducts(response.data.products);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToCart = async (productId: string) => {
    setAddingToCart(productId);
    try {
      await addToCart(productId, 1);
      alert('Product added to cart!');
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to add to cart');
    } finally {
      setAddingToCart(null);
    }
  };

  if (loading) {
    return <div className={styles.container}>Loading products...</div>;
  }

  if (products.length === 0) {
    return (
      <div className={styles.container}>
        <div className={styles.empty}>
          <h2>No products available</h2>
          <p>Check back soon for new items!</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1>Products</h1>
      <div className={styles.grid}>
        {products.map((product) => (
          <div key={product.id} className={styles.card}>
            {product.imageUrl && (
              <img
                src={product.imageUrl}
                alt={product.name}
                className={styles.image}
              />
            )}
            <div className={styles.content}>
              <h3>{product.name}</h3>
              {product.description && <p>{product.description}</p>}
              <div className={styles.footer}>
                <span className={styles.price}>₹{product.price.toFixed(2)}</span>
                {product.stock > 0 ? (
                  <button
                    onClick={() => handleAddToCart(product.id)}
                    disabled={addingToCart === product.id}
                    className={styles.addButton}
                  >
                    {addingToCart === product.id ? 'Adding...' : 'Add to Cart'}
                  </button>
                ) : (
                  <span className={styles.outOfStock}>Out of Stock</span>
                )}
              </div>
              <p className={styles.stock}>
                {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProductsPage;
