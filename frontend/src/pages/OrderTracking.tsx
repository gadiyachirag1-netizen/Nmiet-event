import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import apiClient from '../utils/api';
import { AlertCircle, Package, Truck, CheckCircle, Clock } from 'lucide-react';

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
}

const statusSteps = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

export const OrderTracking: React.FC = () => {
  const { orderId } = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get(`/tracking/${orderId}`);
      setOrder(response.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load order tracking');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-gray-600">Loading tracking information...</div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-red-50 border border-red-200 text-red-800 p-6 rounded-lg max-w-md">
          <div className="flex gap-3">
            <AlertCircle size={24} />
            <div>
              <h2 className="font-bold text-lg">Error</h2>
              <p>{error || 'Order not found'}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentStepIndex = statusSteps.indexOf(order.status);

  const getStepIcon = (step: string) => {
    if (step === 'PENDING') return <Clock className="w-6 h-6" />;
    if (step === 'CONFIRMED') return <CheckCircle className="w-6 h-6" />;
    if (step === 'PROCESSING') return <Package className="w-6 h-6" />;
    if (step === 'SHIPPED') return <Truck className="w-6 h-6" />;
    if (step === 'DELIVERED') return <CheckCircle className="w-6 h-6" />;
    return null;
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Order Tracking</h1>
        <p className="text-gray-600">Order #{order.orderNumber}</p>
        <p className="text-gray-600 text-sm">
          Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>
      </div>

      {/* Main Tracking Timeline */}
      <div className="bg-white p-8 rounded-lg shadow">
        <h2 className="text-xl font-bold text-gray-800 mb-8">Delivery Progress</h2>

        {/* Timeline Steps */}
        <div className="flex justify-between items-center mb-8">
          {statusSteps.map((step, index) => {
            const isCompleted = index <= currentStepIndex;
            const isCurrent = index === currentStepIndex;

            return (
              <div key={step} className="flex flex-col items-center flex-1">
                {/* Connector Line */}
                {index < statusSteps.length - 1 && (
                  <div
                    className={`absolute left-0 right-0 h-1 top-9 -ml-1/2 ${
                      index < currentStepIndex ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                    style={{
                      width: `calc(100% - 4rem)`,
                      marginLeft: `${50 + (index * 100) / (statusSteps.length - 1)}%`,
                    }}
                  />
                )}

                {/* Circle */}
                <div
                  className={`w-16 h-16 rounded-full flex items-center justify-center relative mb-4 ${
                    isCompleted
                      ? 'bg-green-500 text-white'
                      : isCurrent
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-300 text-gray-600'
                  }`}
                >
                  {getStepIcon(step)}
                </div>

                {/* Label */}
                <p className={`text-sm font-medium text-center ${
                  isCompleted ? 'text-gray-800' : 'text-gray-600'
                }`}>
                  {step}
                </p>
              </div>
            );
          })}
        </div>

        {/* Status Details */}
        <div className="mt-12 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-blue-900">
            <strong>Current Status:</strong> Your order is {order.status.toLowerCase()}
          </p>
          {order.shipmentDetails && (
            <p className="text-blue-900 mt-2">
              <strong>Tracking:</strong> {order.shipmentDetails}
            </p>
          )}
        </div>
      </div>

      {/* Order Items */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold text-gray-800 mb-4">Items in Your Order</h2>
        <div className="space-y-4">
          {order.items.map((item) => (
            <div key={item.id} className="flex gap-4 p-4 border rounded-lg hover:bg-gray-50">
              {item.product.imageUrl && (
                <img
                  src={item.product.imageUrl}
                  alt={item.product.name}
                  className="w-20 h-20 object-cover rounded"
                />
              )}
              <div className="flex-1">
                <p className="font-medium text-gray-800">{item.product.name}</p>
                <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                <p className="text-sm text-gray-600">
                  Unit Price: ${item.price.toFixed(2)}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-gray-800">
                  ${(item.price * item.quantity).toFixed(2)}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Order Total */}
        <div className="border-t mt-4 pt-4">
          <div className="flex justify-end">
            <div>
              <p className="text-gray-600">Order Total:</p>
              <p className="text-2xl font-bold text-gray-800">
                ${order.totalAmount.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Delivery Address */}
      {order.shippingAddress && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Delivery Address</h2>
          <p className="text-gray-700 whitespace-pre-line">{order.shippingAddress}</p>
        </div>
      )}

      {/* Status History */}
      {order.statusLogs.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Status History</h2>
          <div className="space-y-3">
            {order.statusLogs.map((log) => (
              <div key={log.id} className="flex gap-4 p-4 border-l-4 border-blue-500 bg-gray-50 rounded">
                <div className="flex-1">
                  <p className="font-medium text-gray-800">
                    {log.fromStatus} → {log.toStatus}
                  </p>
                  {log.reason && (
                    <p className="text-sm text-gray-600 mt-1">{log.reason}</p>
                  )}
                </div>
                <p className="text-sm text-gray-500 whitespace-nowrap">
                  {new Date(log.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
