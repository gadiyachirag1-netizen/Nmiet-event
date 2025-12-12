import React, { useEffect, useState } from 'react';
import apiClient from '../utils/api';
import { AlertCircle, ChevronDown } from 'lucide-react';

interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  product: {
    id: string;
    name: string;
  };
}

interface StatusLog {
  id: string;
  fromStatus: string;
  toStatus: string;
  reason: string | null;
  createdAt: string;
  user: {
    name: string;
    email: string;
  };
}

interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  totalAmount: number;
  status: string;
  shippingAddress: string | null;
  shipmentDetails: string | null;
  createdAt: string;
  items: OrderItem[];
  statusLogs: StatusLog[];
  user: {
    id: string;
    name: string;
    email: string;
  };
}

export const AdminOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<Record<string, string>>({});
  const [shipmentDetails, setShipmentDetails] = useState<Record<string, string>>({});

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const params = statusFilter ? { status: statusFilter } : {};
      const response = await apiClient.get('/orders', { params });
      setOrders(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (orderId: string) => {
    const newStatus = selectedStatus[orderId];
    if (!newStatus) {
      setError('Please select a status');
      return;
    }

    setUpdatingOrderId(orderId);
    try {
      await apiClient.put(`/orders/${orderId}/status`, {
        status: newStatus,
        reason: 'Status updated by admin',
      });
      fetchOrders();
      setSelectedStatus((prev) => {
        const updated = { ...prev };
        delete updated[orderId];
        return updated;
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const handleShipmentUpdate = async (orderId: string) => {
    const details = shipmentDetails[orderId];
    if (!details) {
      setError('Please enter shipment details');
      return;
    }

    setUpdatingOrderId(orderId);
    try {
      await apiClient.put(`/orders/${orderId}/shipment`, {
        shipmentDetails: details,
      });
      fetchOrders();
      setShipmentDetails((prev) => {
        const updated = { ...prev };
        delete updated[orderId];
        return updated;
      });
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to update shipment');
    } finally {
      setUpdatingOrderId(null);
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

  if (loading) {
    return <div className="text-center py-8">Loading orders...</div>;
  }

  const statuses = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Order Management</h1>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Statuses</option>
          {statuses.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg flex gap-2">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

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
                <h3 className="font-bold text-gray-800">{order.orderNumber}</h3>
                <p className="text-gray-600 text-sm">
                  Customer: {order.user.name} ({order.user.email})
                </p>
                <p className="text-gray-600 text-sm">
                  {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div className="flex items-center gap-4">
                <div>
                  <p className="text-gray-600 text-sm">Total Amount</p>
                  <p className="text-lg font-bold text-gray-800">
                    ${order.totalAmount.toFixed(2)}
                  </p>
                </div>

                <div>
                  <span className={`px-4 py-2 rounded-full font-medium ${getStatusColor(order.status)}`}>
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
              <div className="border-t p-6 space-y-4 bg-gray-50">
                {/* Order Items */}
                <div>
                  <h4 className="font-bold text-gray-800 mb-2">Items</h4>
                  <div className="space-y-2">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-gray-700">
                        <span>
                          {item.product.name} x {item.quantity}
                        </span>
                        <span>${(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Shipping Address */}
                {order.shippingAddress && (
                  <div>
                    <h4 className="font-bold text-gray-800 mb-2">Shipping Address</h4>
                    <p className="text-gray-700">{order.shippingAddress}</p>
                  </div>
                )}

                {/* Status History */}
                <div>
                  <h4 className="font-bold text-gray-800 mb-2">Status History</h4>
                  <div className="space-y-2">
                    {order.statusLogs.map((log) => (
                      <div key={log.id} className="text-sm text-gray-700 bg-white p-2 rounded">
                        <p>
                          <span className="font-medium">{log.fromStatus}</span> →{' '}
                          <span className="font-medium">{log.toStatus}</span>
                        </p>
                        <p className="text-gray-600">{log.user.name}</p>
                        {log.reason && <p className="text-gray-600">{log.reason}</p>}
                        <p className="text-gray-500 text-xs">
                          {new Date(log.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Status Update */}
                <div className="bg-white p-4 rounded border border-gray-200">
                  <h4 className="font-bold text-gray-800 mb-2">Update Status</h4>
                  <div className="flex gap-2">
                    <select
                      value={selectedStatus[order.id] || ''}
                      onChange={(e) =>
                        setSelectedStatus((prev) => ({
                          ...prev,
                          [order.id]: e.target.value,
                        }))
                      }
                      className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select Status</option>
                      {statuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => handleStatusUpdate(order.id)}
                      disabled={updatingOrderId === order.id}
                      className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                    >
                      {updatingOrderId === order.id ? 'Updating...' : 'Update'}
                    </button>
                  </div>
                </div>

                {/* Shipment Details */}
                {['SHIPPED', 'DELIVERED'].includes(order.status) && (
                  <div className="bg-white p-4 rounded border border-gray-200">
                    <h4 className="font-bold text-gray-800 mb-2">Shipment Details</h4>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Tracking number or shipment info"
                        value={shipmentDetails[order.id] || order.shipmentDetails || ''}
                        onChange={(e) =>
                          setShipmentDetails((prev) => ({
                            ...prev,
                            [order.id]: e.target.value,
                          }))
                        }
                        className="flex-1 px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                      />
                      <button
                        onClick={() => handleShipmentUpdate(order.id)}
                        disabled={updatingOrderId === order.id}
                        className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 disabled:opacity-50"
                      >
                        {updatingOrderId === order.id ? 'Updating...' : 'Update'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
