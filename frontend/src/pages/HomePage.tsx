import { Link } from 'react-router-dom';
import styles from './HomePage.module.css';

function HomePage() {
  return (
    <div className={styles.container}>
      <div className={styles.hero}>
        <h1>Welcome to Nmiet Event</h1>
        <p>Your one-stop shop for event tickets and merchandise</p>
        <Link to="/products" className={styles.ctaButton}>
          Shop Now
        </Link>
      </div>
      <div className={styles.features}>
        <div className={styles.feature}>
          <h3>🛒 Easy Shopping</h3>
          <p>Browse products and add to cart with ease</p>
        </div>
        <div className={styles.feature}>
          <h3>💳 Secure Payments</h3>
          <p>Powered by Razorpay for safe transactions</p>
        </div>
        <div className={styles.feature}>
          <h3>📦 Order Tracking</h3>
          <p>Track your orders from placed to delivered</p>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
