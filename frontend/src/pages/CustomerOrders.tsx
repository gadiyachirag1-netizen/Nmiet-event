import React, { useEffect, useState } from 'react';
import apiClient from '../utils/api';
import { AlertCircle, ChevronDown } from 'lucide-react';

interface OrderItem {
  id: string;
  product: {
    id: string;
    name: string;
    imageUrl: string | null;
  };
  quantity: number;
  price: number;
}

interface StatusLog {
  id: string;
  fromStatus: string;
  toStatus: string;
  reason: string | null;
  createdAt: string;
}

interface Notification {
  id: string;
  type: string;
  message: string;
  createdAt: string;
}

interface Order {
  id: string;
  orderNumber: string;
  totalAmount: number;
  status: string;
  shippingAddress: string | null;
  shipmentDetails: string | null;
  createdAt: string;
  items: OrderItem[];
  statusLogs: StatusLog[];
  notifications: Notification[];
}

export const CustomerOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/orders');
      setOrders(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      PENDING: 'bg-yellow-100 text-yellow-800',
      CONFIRMED: 'bg-blue-100 text-blue-800',
      PROCESSING: 'bg-blue-200 text-blue-900',
      SHIPPED: 'bg-purple-100 text-purple-800',
      DELIVERED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-red-100 text-red-800',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: string) => {
    const icons: Record<string, string> = {
      PENDING: '⏳',
      CONFIRMED: '✓',
      PROCESSING: '📦',
      SHIPPED: '🚚',
      DELIVERED: '🎉',
      CANCELLED: '❌',
    };
    return icons[status] || '•';
  };

  if (loading) {
    return <div className="text-center py-8">Loading your orders...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">My Orders</h1>
        <p className="text-gray-600">View and track all your orders</p>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg flex gap-2">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="bg-white p-12 rounded-lg shadow text-center">
          <p className="text-gray-600 text-lg">You haven't placed any orders yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-lg shadow">
              <div
                className="p-6 cursor-pointer hover:bg-gray-50 flex justify-between items-center"
                onClick={() =>
                  setExpandedOrderId(expandedOrderId === order.id ? null : order.id)
                }
              >
                <div className="flex-1">
                  <div className="flex items-center gap-4">
                    <div>
                      <h3 className="font-bold text-gray-800">{order.orderNumber}</h3>
                      <p className="text-gray-600 text-sm">
                        {new Date(order.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-gray-600 text-sm">Total Amount</p>
                    <p className="text-lg font-bold text-gray-800">
                      ${order.totalAmount.toFixed(2)}
                    </p>
                  </div>

                  <div>
                    <div className="text-center text-2xl mb-1">{getStatusIcon(order.status)}</div>
                    <span className={`px-4 py-2 rounded-full font-medium text-sm whitespace-nowrap ${getStatusColor(order.status)}`}>
                      {order.status}
                    </span>
                  </div>

                  <ChevronDown
                    size={24}
                    className={`transform transition-transform ${
                      expandedOrderId === order.id ? 'rotate-180' : ''
                    }`}
                  />
                </div>
              </div>

              {expandedOrderId === order.id && (
                <div className="border-t p-6 space-y-6 bg-gray-50">
                  {/* Status Timeline */}
                  <div>
                    <h4 className="font-bold text-gray-800 mb-4">Tracking Status</h4>
                    <div className="space-y-4">
                      {order.statusLogs.length > 0 ? (
                        order.statusLogs.map((log, index) => (
                          <div key={log.id} className="flex gap-4">
                            <div className="flex flex-col items-center">
                              <div className="w-4 h-4 bg-blue-600 rounded-full"></div>
                              {index < order.statusLogs.length - 1 && (
                                <div className="w-1 h-12 bg-blue-200 my-2"></div>
                              )}
                            </div>
                            <div className="pb-4">
                              <p className="font-medium text-gray-800">{log.toStatus}</p>
                              <p className="text-sm text-gray-600">
                                {new Date(log.createdAt).toLocaleDateString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </p>
                              {log.reason && (
                                <p className="text-sm text-gray-500 mt-1">{log.reason}</p>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <p className="text-gray-600">Order pending updates</p>
                      )}
                    </div>
                  </div>

                  {/* Shipment Details */}
                  {order.shipmentDetails && (
                    <div className="bg-white p-4 rounded border-l-4 border-blue-500">
                      <h4 className="font-bold text-gray-800 mb-2">📦 Shipment Information</h4>
                      <p className="text-gray-700">{order.shipmentDetails}</p>
                    </div>
                  )}

                  {/* Order Items */}
                  <div>
                    <h4 className="font-bold text-gray-800 mb-4">Items Ordered</h4>
                    <div className="space-y-3">
                      {order.items.map((item) => (
                        <div key={item.id} className="bg-white p-4 rounded flex justify-between items-center">
                          <div className="flex items-center gap-4 flex-1">
                            {item.product.imageUrl && (
                              <img
                                src={item.product.imageUrl}
                                alt={item.product.name}
                                className="w-16 h-16 object-cover rounded"
                              />
                            )}
                            <div>
                              <p className="font-medium text-gray-800">{item.product.name}</p>
                              <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                            </div>
                          </div>
                          <p className="font-bold text-gray-800">
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Shipping Address */}
                  {order.shippingAddress && (
                    <div className="bg-white p-4 rounded">
                      <h4 className="font-bold text-gray-800 mb-2">Delivery Address</h4>
                      <p className="text-gray-700">{order.shippingAddress}</p>
                    </div>
                  )}

                  {/* Recent Notifications */}
                  {order.notifications.length > 0 && (
                    <div>
                      <h4 className="font-bold text-gray-800 mb-3">Updates</h4>
                      <div className="space-y-2">
                        {order.notifications
                          .slice(0, 3)
                          .map((notification) => (
                            <div key={notification.id} className="bg-blue-50 p-3 rounded text-sm">
                              <p className="text-gray-800">{notification.message}</p>
                              <p className="text-gray-500 text-xs mt-1">
                                {new Date(notification.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
