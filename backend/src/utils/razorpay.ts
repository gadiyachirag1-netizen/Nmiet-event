import Razorpay from 'razorpay';
import crypto from 'crypto';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

export const createRazorpayOrder = async (amount: number, orderId: string) => {
  const options = {
    amount: Math.round(amount * 100),
    currency: 'INR',
    receipt: orderId,
  };
  
  return await razorpay.orders.create(options);
};

export const verifyPaymentSignature = (
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): boolean => {
  const text = `${razorpayOrderId}|${razorpayPaymentId}`;
  const secret = process.env.RAZORPAY_KEY_SECRET || '';
  
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(text)
    .digest('hex');
  
  return expectedSignature === razorpaySignature;
};

export const verifyWebhookSignature = (
  payload: string,
  signature: string
): boolean => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
  
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  
  return expectedSignature === signature;
};

export default razorpay;
