import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export function Home() {
  const { user } = useAuth();

  return (
    <div style={{ maxWidth: '800px', margin: '50px auto', padding: '20px', textAlign: 'center' }}>
      <h1>Welcome to Nmiet Event</h1>
      <p style={{ fontSize: '18px', margin: '20px 0' }}>
        Manage your profile, addresses, wishlist, and orders all in one place.
      </p>
      
      {user ? (
        <div>
          <p style={{ marginBottom: '20px' }}>
            Welcome back, {user.firstName}!
          </p>
          <Link
            to="/dashboard"
            style={{ padding: '12px 24px', backgroundColor: '#007bff', color: 'white', textDecoration: 'none', borderRadius: '4px', display: 'inline-block' }}
          >
            Go to Dashboard
          </Link>
        </div>
      ) : (
        <div>
          <Link
            to="/login"
            style={{ padding: '12px 24px', marginRight: '10px', backgroundColor: '#007bff', color: 'white', textDecoration: 'none', borderRadius: '4px', display: 'inline-block' }}
          >
            Login
          </Link>
          <Link
            to="/register"
            style={{ padding: '12px 24px', backgroundColor: '#28a745', color: 'white', textDecoration: 'none', borderRadius: '4px', display: 'inline-block' }}
          >
            Register
          </Link>
        </div>
      )}
    </div>
  );
}
