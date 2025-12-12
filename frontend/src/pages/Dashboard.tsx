import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Profile } from '../components/Profile';
import { AddressBook } from '../components/AddressBook';
import { Wishlist } from '../components/Wishlist';
import { OrderHistory } from '../components/OrderHistory';

type Tab = 'profile' | 'addresses' | 'wishlist' | 'orders';

export function Dashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const tabStyle = (tab: Tab) => ({
    padding: '10px 20px',
    marginRight: '5px',
    backgroundColor: activeTab === tab ? '#007bff' : '#f0f0f0',
    color: activeTab === tab ? 'white' : '#333',
    border: 'none',
    borderRadius: '4px 4px 0 0',
    cursor: 'pointer',
    fontSize: '14px',
  });

  return (
    <div style={{ maxWidth: '1000px', margin: '20px auto', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Dashboard</h1>
        <div>
          <span style={{ marginRight: '15px' }}>
            Welcome, {user?.firstName} {user?.lastName}
          </span>
          <button
            onClick={handleLogout}
            style={{ padding: '8px 16px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Logout
          </button>
        </div>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <button style={tabStyle('profile')} onClick={() => setActiveTab('profile')}>
          Profile
        </button>
        <button style={tabStyle('addresses')} onClick={() => setActiveTab('addresses')}>
          Addresses
        </button>
        <button style={tabStyle('wishlist')} onClick={() => setActiveTab('wishlist')}>
          Wishlist
        </button>
        <button style={tabStyle('orders')} onClick={() => setActiveTab('orders')}>
          Orders
        </button>
      </div>

      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '4px', border: '1px solid #ddd' }}>
        {activeTab === 'profile' && <Profile />}
        {activeTab === 'addresses' && <AddressBook />}
        {activeTab === 'wishlist' && <Wishlist />}
        {activeTab === 'orders' && <OrderHistory />}
      </div>
    </div>
  );
}
