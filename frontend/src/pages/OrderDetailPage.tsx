import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import client from '../api/client';
import { useAuthStore } from '../store/authStore';
import { Order } from '../types';
import styles from './OrderDetailPage.module.css';

function OrderDetailPage() {
  const { orderId } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (orderId) {
      loadOrder();
    }
  }, [user, orderId, navigate]);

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

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this order?')) {
      return;
    }

    setCancelling(true);
    try {
      await client.post(`/orders/${orderId}/cancel`);
      await loadOrder();
      alert('Order cancelled successfully');
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to cancel order');
    } finally {
      setCancelling(false);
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

  const canCancel = (status: string) => {
    return ['PENDING', 'PLACED', 'PAID'].includes(status);
  };

  if (loading) {
    return <div className={styles.container}>Loading order...</div>;
  }

  if (!order) {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <h2>Order not found</h2>
          <Link to="/orders" className={styles.button}>
            Back to Orders
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <div>
          <Link to="/orders" className={styles.backLink}>
            ← Back to Orders
          </Link>
          <h1>Order Details</h1>
        </div>
        {canCancel(order.status) && (
          <button
            onClick={handleCancel}
            disabled={cancelling}
            className={styles.cancelButton}
          >
            {cancelling ? 'Cancelling...' : 'Cancel Order'}
          </button>
        )}
      </div>

      <div className={styles.content}>
        <div className={styles.main}>
          <section className={styles.section}>
            <div className={styles.orderInfo}>
              <div className={styles.infoRow}>
                <span>Order Number:</span>
                <strong>{order.orderNumber}</strong>
              </div>
              <div className={styles.infoRow}>
                <span>Order Date:</span>
                <span>
                  {new Date(order.createdAt).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
              <div className={styles.infoRow}>
                <span>Status:</span>
                <span
                  className={styles.status}
                  style={{ backgroundColor: getStatusColor(order.status) }}
                >
                  {order.status}
                </span>
              </div>
              <div className={styles.infoRow}>
                <span>Payment Status:</span>
                <span
                  className={styles.status}
                  style={{
                    backgroundColor: getStatusColor(order.paymentStatus),
                  }}
                >
                  {order.paymentStatus}
                </span>
              </div>
              {order.trackingNumber && (
                <div className={styles.infoRow}>
                  <span>Tracking Number:</span>
                  <strong>{order.trackingNumber}</strong>
                </div>
              )}
            </div>
          </section>

          <section className={styles.section}>
            <h2>Order Items</h2>
            <div className={styles.items}>
              {order.items.map((item) => (
                <div key={item.id} className={styles.item}>
                  {item.product.imageUrl && (
                    <img src={item.product.imageUrl} alt={item.product.name} />
                  )}
                  <div className={styles.itemDetails}>
                    <h3>{item.product.name}</h3>
                    {item.product.description && (
                      <p>{item.product.description}</p>
                    )}
                    <p className={styles.quantity}>Quantity: {item.quantity}</p>
                  </div>
                  <div className={styles.itemPrice}>
                    <span>₹{item.price.toFixed(2)} each</span>
                    <strong>₹{(item.price * item.quantity).toFixed(2)}</strong>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className={styles.section}>
            <h2>Delivery Address</h2>
            <div className={styles.address}>
              <p><strong>{order.address.name}</strong></p>
              <p>{order.address.addressLine1}</p>
              {order.address.addressLine2 && <p>{order.address.addressLine2}</p>}
              <p>
                {order.address.city}, {order.address.state}{' '}
                {order.address.zipCode}
              </p>
              <p>Phone: {order.address.phone}</p>
            </div>
          </section>

          {order.statusHistory && order.statusHistory.length > 0 && (
            <section className={styles.section}>
              <h2>Order Timeline</h2>
              <div className={styles.timeline}>
                {order.statusHistory.map((history) => (
                  <div key={history.id} className={styles.timelineItem}>
                    <div
                      className={styles.timelineDot}
                      style={{
                        backgroundColor: getStatusColor(history.status),
                      }}
                    />
                    <div className={styles.timelineContent}>
                      <strong>{history.status}</strong>
                      <p className={styles.timelineDate}>
                        {new Date(history.createdAt).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                      {history.notes && <p>{history.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <div className={styles.sidebar}>
          <section className={styles.section}>
            <h2>Payment Summary</h2>
            <div className={styles.summaryRow}>
              <span>Subtotal:</span>
              <span>₹{order.subtotal.toFixed(2)}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Shipping:</span>
              <span>₹{order.shippingCost.toFixed(2)}</span>
            </div>
            <div className={styles.summaryRow}>
              <span>Tax:</span>
              <span>₹{order.taxAmount.toFixed(2)}</span>
            </div>
            {order.discountAmount > 0 && (
              <div className={styles.summaryRow}>
                <span>Discount:</span>
                <span className={styles.discount}>
                  -₹{order.discountAmount.toFixed(2)}
                </span>
              </div>
            )}
            <div className={styles.summaryRow + ' ' + styles.total}>
              <span>Total:</span>
              <span>₹{order.totalAmount.toFixed(2)}</span>
            </div>

            {order.payment && (
              <div className={styles.paymentInfo}>
                <h3>Payment Details</h3>
                <p>Payment ID: {order.payment.razorpayPaymentId || 'N/A'}</p>
                {order.payment.method && <p>Method: {order.payment.method}</p>}
                <p>
                  Status:{' '}
                  <span
                    className={styles.status}
                    style={{
                      backgroundColor: getStatusColor(order.payment.status),
                    }}
                  >
                    {order.payment.status}
                  </span>
                </p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default OrderDetailPage;
