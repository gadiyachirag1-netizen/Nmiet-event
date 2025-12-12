import { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { WishlistItem } from '../types';

export function Wishlist() {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    productId: '',
    productName: '',
    productImage: '',
    price: 0,
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadWishlist();
  }, []);

  const loadWishlist = async () => {
    try {
      const data = await apiClient.getWishlist();
      setWishlistItems((data as any).wishlistItems);
    } catch (err) {
      setError('Failed to load wishlist');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');

    try {
      await apiClient.addToWishlist(formData);
      setMessage('Item added to wishlist');
      resetForm();
      loadWishlist();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add item');
    }
  };

  const handleRemove = async (id: string) => {
    if (!confirm('Remove this item from wishlist?')) return;

    try {
      await apiClient.removeFromWishlist(id);
      setMessage('Item removed from wishlist');
      loadWishlist();
    } catch (err) {
      setError('Failed to remove item');
    }
  };

  const resetForm = () => {
    setFormData({
      productId: '',
      productName: '',
      productImage: '',
      price: 0,
    });
    setIsAdding(false);
  };

  return (
    <div>
      <h2>Wishlist</h2>

      {message && (
        <div style={{ padding: '10px', marginBottom: '10px', backgroundColor: '#d4edda', border: '1px solid #c3e6cb', borderRadius: '4px', color: '#155724' }}>
          {message}
        </div>
      )}
      {error && (
        <div style={{ padding: '10px', marginBottom: '10px', backgroundColor: '#fee', border: '1px solid #fcc', borderRadius: '4px', color: '#c00' }}>
          {error}
        </div>
      )}

      {!isAdding ? (
        <>
          <button
            onClick={() => setIsAdding(true)}
            style={{ padding: '8px 16px', marginBottom: '20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Add Item
          </button>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
            {wishlistItems.length === 0 ? (
              <p>Your wishlist is empty</p>
            ) : (
              wishlistItems.map((item) => (
                <div
                  key={item.id}
                  style={{ padding: '15px', border: '1px solid #ddd', borderRadius: '4px', textAlign: 'center' }}
                >
                  {item.productImage && (
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '4px', marginBottom: '10px' }}
                    />
                  )}
                  <h4 style={{ margin: '10px 0' }}>{item.productName}</h4>
                  <p style={{ fontSize: '18px', fontWeight: 'bold', color: '#28a745', margin: '10px 0' }}>
                    ${item.price.toFixed(2)}
                  </p>
                  <p style={{ fontSize: '12px', color: '#666', margin: '5px 0' }}>
                    Added: {new Date(item.addedAt).toLocaleDateString()}
                  </p>
                  <button
                    onClick={() => handleRemove(item.id)}
                    style={{ padding: '8px 16px', marginTop: '10px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', width: '100%' }}
                  >
                    Remove
                  </button>
                </div>
              ))
            )}
          </div>
        </>
      ) : (
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Product ID</label>
            <input
              type="text"
              value={formData.productId}
              onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
              required
              style={{ width: '100%', padding: '8px', fontSize: '14px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Product Name</label>
            <input
              type="text"
              value={formData.productName}
              onChange={(e) => setFormData({ ...formData, productName: e.target.value })}
              required
              style={{ width: '100%', padding: '8px', fontSize: '14px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Product Image URL (optional)</label>
            <input
              type="text"
              value={formData.productImage}
              onChange={(e) => setFormData({ ...formData, productImage: e.target.value })}
              style={{ width: '100%', padding: '8px', fontSize: '14px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
          </div>
          <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Price</label>
            <input
              type="number"
              step="0.01"
              value={formData.price}
              onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
              required
              style={{ width: '100%', padding: '8px', fontSize: '14px', borderRadius: '4px', border: '1px solid #ccc' }}
            />
          </div>
          <button
            type="submit"
            style={{ padding: '8px 16px', marginRight: '10px', backgroundColor: '#28a745', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Add to Wishlist
          </button>
          <button
            type="button"
            onClick={resetForm}
            style={{ padding: '8px 16px', backgroundColor: '#6c757d', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Cancel
          </button>
        </form>
      )}
    </div>
  );
}
