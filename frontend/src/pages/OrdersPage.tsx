import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import client from '../api/client';
import { useAuthStore } from '../store/authStore';
import { Order } from '../types';
import styles from './OrdersPage.module.css';

function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadOrders();
  }, [user, navigate]);

  const loadOrders = async () => {
    try {
      const response = await client.get('/orders');
      setOrders(response.data.orders);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PAID':
      case 'DELIVERED':
        return '#4caf50';
      case 'SHIPPED':
      case 'PROCESSING':
        return '#2196f3';
      case 'PLACED':
        return '#ff9800';
      case 'FAILED':
      case 'CANCELLED':
        return '#f44336';
      default:
        return '#999';
    }
  };

  if (loading) {
    return <div className={styles.container}>Loading orders...</div>;
  }

  if (orders.length === 0) {
    return (
      <div className={styles.container}>
        <div className={styles.empty}>
          <h2>No orders yet</h2>
          <p>Start shopping to see your orders here!</p>
          <Link to="/products" className={styles.button}>
            Shop Now
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1>My Orders</h1>
      <div className={styles.orders}>
        {orders.map((order) => (
          <Link key={order.id} to={`/orders/${order.id}`} className={styles.orderCard}>
            <div className={styles.orderHeader}>
              <div>
                <strong>{order.orderNumber}</strong>
                <p className={styles.date}>
                  {new Date(order.createdAt).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
              <div className={styles.statusContainer}>
                <span
                  className={styles.status}
                  style={{ backgroundColor: getStatusColor(order.status) }}
                >
                  {order.status}
                </span>
                <span className={styles.total}>₹{order.totalAmount.toFixed(2)}</span>
              </div>
            </div>
            <div className={styles.orderItems}>
              {order.items.map((item) => (
                <div key={item.id} className={styles.orderItem}>
                  <span>{item.product.name}</span>
                  <span className={styles.quantity}>× {item.quantity}</span>
                </div>
              ))}
            </div>
            {order.trackingNumber && (
              <div className={styles.tracking}>
                Tracking: {order.trackingNumber}
              </div>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}

export default OrdersPage;
