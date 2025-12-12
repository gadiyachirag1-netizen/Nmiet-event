import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import styles from './Layout.module.css';

function Layout() {
  const { user, logout } = useAuthStore();
  const { cart } = useCartStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const cartItemsCount = cart?.items.reduce((sum, item) => sum + item.quantity, 0) || 0;

  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <div className={styles.container}>
          <Link to="/" className={styles.logo}>
            Nmiet Event
          </Link>
          <nav className={styles.nav}>
            <Link to="/products">Products</Link>
            <Link to="/cart" className={styles.cartLink}>
              Cart {cartItemsCount > 0 && <span className={styles.badge}>{cartItemsCount}</span>}
            </Link>
            {user ? (
              <>
                <Link to="/orders">Orders</Link>
                <span className={styles.userName}>{user.name}</span>
                <button onClick={handleLogout} className={styles.logoutBtn}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login">Login</Link>
                <Link to="/register">Register</Link>
              </>
            )}
          </nav>
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
      <footer className={styles.footer}>
        <div className={styles.container}>
          <p>&copy; 2024 Nmiet Event. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default Layout;
