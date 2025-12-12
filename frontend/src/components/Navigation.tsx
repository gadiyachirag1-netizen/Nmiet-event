import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, Menu, X, BarChart3, ShoppingCart, Package, Home } from 'lucide-react';

export const Navigation: React.FC = () => {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <nav className="bg-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <Link to={isAdmin ? '/admin' : '/orders'} className="text-xl font-bold text-blue-600">
              NMIET Event
            </Link>

            <div className="hidden md:flex gap-6">
              {isAdmin ? (
                <>
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 text-gray-700 hover:text-blue-600"
                  >
                    <BarChart3 size={20} />
                    Dashboard
                  </Link>
                  <Link
                    to="/admin/products"
                    className="flex items-center gap-2 text-gray-700 hover:text-blue-600"
                  >
                    <Package size={20} />
                    Products
                  </Link>
                  <Link
                    to="/admin/orders"
                    className="flex items-center gap-2 text-gray-700 hover:text-blue-600"
                  >
                    <ShoppingCart size={20} />
                    Orders
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/products"
                    className="flex items-center gap-2 text-gray-700 hover:text-blue-600"
                  >
                    <Package size={20} />
                    Shop
                  </Link>
                  <Link
                    to="/orders"
                    className="flex items-center gap-2 text-gray-700 hover:text-blue-600"
                  >
                    <ShoppingCart size={20} />
                    My Orders
                  </Link>
                  <Link
                    to="/tracking"
                    className="flex items-center gap-2 text-gray-700 hover:text-blue-600"
                  >
                    <Home size={20} />
                    Tracking
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <span className="text-gray-600">{user.name}</span>
            {isAdmin && <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm">Admin</span>}
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg"
            >
              <LogOut size={20} />
              Logout
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileMenuOpen && (
          <div className="md:hidden pb-4 space-y-2">
            {isAdmin ? (
              <>
                <Link
                  to="/admin"
                  className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
                >
                  Dashboard
                </Link>
                <Link
                  to="/admin/products"
                  className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
                >
                  Products
                </Link>
                <Link
                  to="/admin/orders"
                  className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
                >
                  Orders
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/products"
                  className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
                >
                  Shop
                </Link>
                <Link
                  to="/orders"
                  className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
                >
                  My Orders
                </Link>
                <Link
                  to="/tracking"
                  className="block px-4 py-2 text-gray-700 hover:bg-gray-100 rounded"
                >
                  Tracking
                </Link>
              </>
            )}
            <button
              onClick={handleLogout}
              className="w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};
