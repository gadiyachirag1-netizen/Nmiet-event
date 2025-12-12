import { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { Order } from '../types';

export function OrderHistory() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      const data = await apiClient.getOrders();
      setOrders((data as any).orders);
    } catch (err) {
      setError('Failed to load orders');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#ffc107';
      case 'processing':
        return '#17a2b8';
      case 'shipped':
        return '#007bff';
      case 'delivered':
        return '#28a745';
      case 'cancelled':
        return '#dc3545';
      default:
        return '#6c757d';
    }
  };

  return (
    <div>
      <h2>Order History</h2>

      {error && (
        <div style={{ padding: '10px', marginBottom: '10px', backgroundColor: '#fee', border: '1px solid #fcc', borderRadius: '4px', color: '#c00' }}>
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <p>No orders found</p>
      ) : (
        <div>
          {orders.map((order) => (
            <div
              key={order.id}
              style={{ padding: '15px', marginBottom: '15px', border: '1px solid #ddd', borderRadius: '4px' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '10px' }}>
                <div>
                  <h4 style={{ margin: '0 0 5px 0' }}>Order #{order.orderNumber}</h4>
                  <p style={{ margin: '5px 0', fontSize: '14px', color: '#666' }}>
                    Date: {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                  <p style={{ margin: '5px 0', fontSize: '14px' }}>
                    Status:{' '}
                    <span
                      style={{
                        padding: '2px 8px',
                        backgroundColor: getStatusColor(order.status),
                        color: 'white',
                        borderRadius: '3px',
                        fontSize: '12px',
                        textTransform: 'capitalize',
                      }}
                    >
                      {order.status}
                    </span>
                  </p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: '20px', fontWeight: 'bold', margin: '0 0 10px 0' }}>
                    ${order.total.toFixed(2)}
                  </p>
                  <button
                    onClick={() => setSelectedOrder(selectedOrder?.id === order.id ? null : order)}
                    style={{ padding: '5px 15px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '12px' }}
                  >
                    {selectedOrder?.id === order.id ? 'Hide Details' : 'View Details'}
                  </button>
                </div>
              </div>

              {selectedOrder?.id === order.id && (
                <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #ddd' }}>
                  <h5 style={{ margin: '0 0 10px 0' }}>Order Items:</h5>
                  {order.items.map((item) => (
                    <div
                      key={item.id}
                      style={{ padding: '10px', marginBottom: '10px', backgroundColor: '#f8f9fa', borderRadius: '4px' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <div>
                          <p style={{ margin: '0 0 5px 0', fontWeight: 'bold' }}>{item.productName}</p>
                          <p style={{ margin: '0', fontSize: '14px', color: '#666' }}>
                            Quantity: {item.quantity}
                          </p>
                        </div>
                        <div style={{ textAlign: 'right' }}>
                          <p style={{ margin: '0 0 5px 0', fontWeight: 'bold' }}>
                            ${item.price.toFixed(2)}
                          </p>
                          <p style={{ margin: '0', fontSize: '14px', color: '#666' }}>
                            Subtotal: ${(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                  <div style={{ marginTop: '15px', paddingTop: '10px', borderTop: '1px solid #ddd', textAlign: 'right' }}>
                    <p style={{ fontSize: '18px', fontWeight: 'bold', margin: '0' }}>
                      Total: ${order.total.toFixed(2)}
                    </p>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
