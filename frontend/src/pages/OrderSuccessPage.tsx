import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import client from '../api/client';
import { Order } from '../types';
import styles from './OrderResultPage.module.css';

function OrderSuccessPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (orderId) {
      loadOrder();
    }
  }, [orderId]);

  const loadOrder = async () => {
    try {
      const response = await client.get(`/orders/${orderId}`);
      setOrder(response.data.order);
    } catch (error) {
      console.error('Error loading order:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className={styles.container}>Loading order details...</div>;
  }

  if (!order) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <h2>Order not found</h2>
          <Link to="/orders" className={styles.button}>
            View All Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.successIcon}>✓</div>
        <h1>Order Placed Successfully!</h1>
        <p className={styles.message}>
          Thank you for your purchase. Your order has been confirmed.
        </p>

        <div className={styles.orderInfo}>
          <div className={styles.infoRow}>
            <span>Order Number:</span>
            <strong>{order.orderNumber}</strong>
          </div>
          <div className={styles.infoRow}>
            <span>Total Amount:</span>
            <strong>₹{order.totalAmount.toFixed(2)}</strong>
          </div>
          <div className={styles.infoRow}>
            <span>Status:</span>
            <span className={styles.statusBadge}>{order.status}</span>
          </div>
        </div>

        <div className={styles.items}>
          <h3>Order Items</h3>
          {order.items.map((item) => (
            <div key={item.id} className={styles.item}>
              <div>
                <strong>{item.product.name}</strong>
                <p>Quantity: {item.quantity}</p>
              </div>
              <span>₹{(item.price * item.quantity).toFixed(2)}</span>
            </div>
          ))}
        </div>

        <div className={styles.address}>
          <h3>Delivery Address</h3>
          <p><strong>{order.address.name}</strong></p>
          <p>{order.address.addressLine1}</p>
          {order.address.addressLine2 && <p>{order.address.addressLine2}</p>}
          <p>{order.address.city}, {order.address.state} {order.address.zipCode}</p>
          <p>Phone: {order.address.phone}</p>
        </div>

        <div className={styles.actions}>
          <Link to="/orders" className={styles.button}>
            View All Orders
          </Link>
          <Link to="/products" className={styles.buttonSecondary}>
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default OrderSuccessPage;
