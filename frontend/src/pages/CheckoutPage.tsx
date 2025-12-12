import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import client from '../api/client';
import { useAuthStore } from '../store/authStore';
import { useCartStore } from '../store/cartStore';
import { Address, CheckoutCalculation } from '../types';
import styles from './CheckoutPage.module.css';

declare global {
  interface Window {
    Razorpay: any;
  }
}

function CheckoutPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>('');
  const [promoCode, setPromoCode] = useState('');
  const [calculation, setCalculation] = useState<CheckoutCalculation | null>(null);
  const [loading, setLoading] = useState(false);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const { user } = useAuthStore();
  const { cart, fetchCart } = useCartStore();
  const navigate = useNavigate();

  const [newAddress, setNewAddress] = useState({
    name: '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India',
    isDefault: false,
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadAddresses();
    fetchCart();
  }, [user, navigate, fetchCart]);

  useEffect(() => {
    if (selectedAddressId) {
      calculateTotal();
    }
  }, [selectedAddressId, promoCode]);

  const loadAddresses = async () => {
    try {
      const response = await client.get('/addresses');
      const addressList = response.data.addresses;
      setAddresses(addressList);
      const defaultAddress = addressList.find((a: Address) => a.isDefault);
      if (defaultAddress) {
        setSelectedAddressId(defaultAddress.id);
      } else if (addressList.length > 0) {
        setSelectedAddressId(addressList[0].id);
      }
    } catch (error) {
      console.error('Error loading addresses:', error);
    }
  };

  const calculateTotal = async () => {
    try {
      const response = await client.post('/checkout/calculate', {
        addressId: selectedAddressId,
        promoCode,
      });
      setCalculation(response.data);
    } catch (error: any) {
      console.error('Error calculating total:', error);
      alert(error.response?.data?.error || 'Failed to calculate total');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await client.post('/addresses', newAddress);
      await loadAddresses();
      setShowAddressForm(false);
      setNewAddress({
        name: '',
        phone: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        zipCode: '',
        country: 'India',
        isDefault: false,
      });
    } catch (error: any) {
      alert(error.response?.data?.error || 'Failed to add address');
    }
  };

  const handlePayment = async () => {
    if (!selectedAddressId) {
      alert('Please select a delivery address');
      return;
    }

    setLoading(true);

    try {
      const response = await client.post('/payment/create-order', {
        addressId: selectedAddressId,
        promoCode,
      });

      const { order, razorpayOrder, razorpayKeyId } = response.data;

      const options = {
        key: razorpayKeyId,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: 'Nmiet Event',
        description: `Order #${order.orderNumber}`,
        order_id: razorpayOrder.id,
        handler: async function (response: any) {
          try {
            const verifyResponse = await client.post('/payment/verify', {
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
            });

            if (verifyResponse.data.success) {
              navigate(`/order-success/${verifyResponse.data.order.id}`);
            }
          } catch (error) {
            console.error('Payment verification failed:', error);
            navigate('/order-failure');
          }
        },
        prefill: {
          name: user?.name,
          email: user?.email,
        },
        theme: {
          color: '#667eea',
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const razorpay = new window.Razorpay(options);
      razorpay.on('payment.failed', function () {
        navigate('/order-failure');
      });
      razorpay.open();
      setLoading(false);
    } catch (error: any) {
      console.error('Payment error:', error);
      alert(error.response?.data?.error || 'Failed to create payment');
      setLoading(false);
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className={styles.container}>
        <div className={styles.empty}>
          <h2>Your cart is empty</h2>
          <button onClick={() => navigate('/products')} className={styles.button}>
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1>Checkout</h1>
      <div className={styles.content}>
        <div className={styles.main}>
          <section className={styles.section}>
            <h2>Delivery Address</h2>
            {addresses.length > 0 ? (
              <div className={styles.addresses}>
                {addresses.map((address) => (
                  <label key={address.id} className={styles.addressCard}>
                    <input
                      type="radio"
                      name="address"
                      value={address.id}
                      checked={selectedAddressId === address.id}
                      onChange={(e) => setSelectedAddressId(e.target.value)}
                    />
                    <div>
                      <strong>{address.name}</strong> {address.isDefault && <span className={styles.defaultBadge}>Default</span>}
                      <p>{address.addressLine1}</p>
                      {address.addressLine2 && <p>{address.addressLine2}</p>}
                      <p>{address.city}, {address.state} {address.zipCode}</p>
                      <p>Phone: {address.phone}</p>
                    </div>
                  </label>
                ))}
              </div>
            ) : (
              <p>No addresses found. Please add one.</p>
            )}
            <button
              onClick={() => setShowAddressForm(!showAddressForm)}
              className={styles.addAddressButton}
            >
              {showAddressForm ? 'Cancel' : '+ Add New Address'}
            </button>

            {showAddressForm && (
              <form onSubmit={handleAddAddress} className={styles.addressForm}>
                <div className={styles.formRow}>
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={newAddress.name}
                    onChange={(e) => setNewAddress({ ...newAddress, name: e.target.value })}
                    required
                  />
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    value={newAddress.phone}
                    onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                    required
                  />
                </div>
                <input
                  type="text"
                  placeholder="Address Line 1"
                  value={newAddress.addressLine1}
                  onChange={(e) => setNewAddress({ ...newAddress, addressLine1: e.target.value })}
                  required
                />
                <input
                  type="text"
                  placeholder="Address Line 2 (Optional)"
                  value={newAddress.addressLine2}
                  onChange={(e) => setNewAddress({ ...newAddress, addressLine2: e.target.value })}
                />
                <div className={styles.formRow}>
                  <input
                    type="text"
                    placeholder="City"
                    value={newAddress.city}
                    onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                    required
                  />
                  <input
                    type="text"
                    placeholder="State"
                    value={newAddress.state}
                    onChange={(e) => setNewAddress({ ...newAddress, state: e.target.value })}
                    required
                  />
                  <input
                    type="text"
                    placeholder="ZIP Code"
                    value={newAddress.zipCode}
                    onChange={(e) => setNewAddress({ ...newAddress, zipCode: e.target.value })}
                    required
                  />
                </div>
                <label className={styles.checkbox}>
                  <input
                    type="checkbox"
                    checked={newAddress.isDefault}
                    onChange={(e) => setNewAddress({ ...newAddress, isDefault: e.target.checked })}
                  />
                  Set as default address
                </label>
                <button type="submit" className={styles.button}>
                  Save Address
                </button>
              </form>
            )}
          </section>

          <section className={styles.section}>
            <h2>Order Items</h2>
            <div className={styles.items}>
              {cart.items.map((item) => (
                <div key={item.id} className={styles.item}>
                  {item.product.imageUrl && (
                    <img src={item.product.imageUrl} alt={item.product.name} />
                  )}
                  <div className={styles.itemDetails}>
                    <h4>{item.product.name}</h4>
                    <p>Quantity: {item.quantity}</p>
                  </div>
                  <p className={styles.itemPrice}>₹{(item.product.price * item.quantity).toFixed(2)}</p>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className={styles.summary}>
          <h2>Order Summary</h2>
          
          <div className={styles.promoCode}>
            <input
              type="text"
              placeholder="Promo Code"
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
            />
            <button onClick={calculateTotal}>Apply</button>
          </div>

          {calculation && (
            <>
              <div className={styles.summaryRow}>
                <span>Subtotal:</span>
                <span>₹{calculation.subtotal.toFixed(2)}</span>
              </div>
              <div className={styles.summaryRow}>
                <span>Shipping:</span>
                <span>₹{calculation.shippingCost.toFixed(2)}</span>
              </div>
              <div className={styles.summaryRow}>
                <span>Tax (18%):</span>
                <span>₹{calculation.taxAmount.toFixed(2)}</span>
              </div>
              {calculation.discountAmount > 0 && (
                <div className={styles.summaryRow}>
                  <span>Discount:</span>
                  <span className={styles.discount}>-₹{calculation.discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className={styles.summaryRow + ' ' + styles.total}>
                <span>Total:</span>
                <span>₹{calculation.totalAmount.toFixed(2)}</span>
              </div>
            </>
          )}

          <button
            onClick={handlePayment}
            disabled={!selectedAddressId || loading}
            className={styles.payButton}
          >
            {loading ? 'Processing...' : 'Proceed to Payment'}
          </button>

          <p className={styles.secureNote}>🔒 Secure payment powered by Razorpay</p>
        </div>
      </div>
    </div>
  );
}

export default CheckoutPage;
