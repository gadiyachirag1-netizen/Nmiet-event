import { Link } from 'react-router-dom';
import styles from './OrderResultPage.module.css';

function OrderFailurePage() {
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.failureIcon}>✕</div>
        <h1>Payment Failed</h1>
        <p className={styles.message}>
          Unfortunately, your payment could not be processed. Please try again.
        </p>

        <div className={styles.actions}>
          <Link to="/cart" className={styles.button}>
            Return to Cart
          </Link>
          <Link to="/products" className={styles.buttonSecondary}>
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}

export default OrderFailurePage;
