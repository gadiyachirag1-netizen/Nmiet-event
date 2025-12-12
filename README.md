# Nmiet Event - E-commerce Platform

A full-stack e-commerce platform with shopping cart, checkout, and Razorpay payment integration.

## Features

### Backend
- RESTful API with Express.js and TypeScript
- PostgreSQL database with Prisma ORM
- JWT-based authentication
- Guest and authenticated cart management
- Signed cookies for guest cart persistence
- Address management
- Checkout with shipping and tax calculation
- Razorpay payment integration
- Order management with status tracking
- Payment verification and webhooks
- Order status timeline (Pending → Placed → Paid → Shipped → Delivered)

### Frontend
- React with TypeScript
- Zustand for state management
- Shopping cart with localStorage persistence
- Cart sync on login (guest → authenticated)
- Multi-step checkout flow
- Address management
- Razorpay payment modal integration
- Order success/failure screens
- Order history and tracking
- Responsive design

## Tech Stack

### Backend
- Node.js
- Express.js
- TypeScript
- Prisma ORM
- PostgreSQL
- Razorpay SDK
- JWT & bcryptjs

### Frontend
- React
- TypeScript
- Zustand
- Axios
- React Router
- CSS Modules
- Vite

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL database
- Razorpay account (for payment integration)

### Installation

1. **Install dependencies:**
   ```bash
   npm run install:all
   ```

2. **Backend configuration:**
   - Copy `.env.example` to `.env` in the backend directory
   ```bash
   cp backend/.env.example backend/.env
   ```
   - Update the environment variables:
     - `DATABASE_URL`: PostgreSQL connection string
     - `JWT_SECRET`: Secret key for JWT tokens
     - `COOKIE_SECRET`: Secret key for signed cookies
     - `RAZORPAY_KEY_ID`: Your Razorpay key ID
     - `RAZORPAY_KEY_SECRET`: Your Razorpay key secret
     - `RAZORPAY_WEBHOOK_SECRET`: Razorpay webhook secret
     - `FRONTEND_URL`: Frontend URL for CORS

3. **Frontend configuration:**
   - Copy `.env.example` to `.env` in the frontend directory
   ```bash
   cp frontend/.env.example frontend/.env
   ```

4. **Database setup:**
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   ```

5. **Seed sample products (optional):**
   Create a seed script or manually add products using the API.

### Development

Start both backend and frontend:
```bash
npm run dev
```

Or run separately:
```bash
# Backend (runs on port 3001)
npm run dev:backend

# Frontend (runs on port 5173)
npm run dev:frontend
```

### Production Build

```bash
npm run build
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `GET /api/auth/me` - Get current user

### Products
- `GET /api/products` - Get all products
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product (admin)

### Cart
- `GET /api/cart` - Get cart
- `POST /api/cart/items` - Add item to cart
- `PUT /api/cart/items/:id` - Update cart item quantity
- `DELETE /api/cart/items/:id` - Remove item from cart
- `POST /api/cart/sync` - Sync guest cart with authenticated cart

### Addresses
- `GET /api/addresses` - Get user addresses
- `POST /api/addresses` - Create address
- `PUT /api/addresses/:id` - Update address
- `DELETE /api/addresses/:id` - Delete address

### Checkout
- `POST /api/checkout/calculate` - Calculate order totals

### Orders
- `GET /api/orders` - Get user orders
- `GET /api/orders/:id` - Get order by ID
- `POST /api/orders/:id/cancel` - Cancel order

### Payment
- `POST /api/payment/create-order` - Create Razorpay order
- `POST /api/payment/verify` - Verify payment signature
- `POST /api/payment/webhook` - Razorpay webhook handler
- `GET /api/payment/config` - Get Razorpay public config

## Key Features Implementation

### Cart Persistence
- Guest carts use signed cookies for identification
- Cart data stored in localStorage
- Automatic sync when user logs in
- Cart persists across page reloads

### Payment Flow
1. User selects delivery address
2. System calculates totals (subtotal, shipping, tax, discount)
3. Creates order and Razorpay order
4. Opens Razorpay payment modal
5. User completes payment
6. Backend verifies payment signature
7. Updates order status and clears cart
8. Decrements product stock
9. Redirects to success/failure page

### Order Status Timeline
- PENDING - Order created
- PLACED - Order placed
- PAID - Payment verified
- PROCESSING - Order being processed
- SHIPPED - Order shipped
- DELIVERED - Order delivered
- CANCELLED - Order cancelled by user
- FAILED - Payment failed

### Stock Management
- Real-time stock validation during add to cart
- Stock check during checkout
- Automatic stock decrement on successful payment
- Out of stock indicators in product list

### Promo Codes
- `SAVE10` - 10% discount
- `SAVE20` - 20% discount

## Security Features
- HTTP-only cookies for authentication
- Signed cookies for guest cart
- Payment signature verification
- Webhook signature verification
- Input validation
- SQL injection prevention (Prisma)
- XSS protection

## Database Schema

Key models:
- User - User accounts
- Product - Product catalog
- Cart - Shopping carts (guest and authenticated)
- CartItem - Cart items with quantities
- Address - User delivery addresses
- Order - Order information
- OrderItem - Order items snapshot
- PaymentTransaction - Payment details
- OrderStatusHistory - Status timeline

## Testing Razorpay

For testing, use Razorpay test mode:
- Test Key ID and Secret from Razorpay Dashboard
- Use test card numbers provided by Razorpay
- Webhook testing with ngrok or similar tools

## Prisma Commands

```bash
# Generate Prisma Client
npm run prisma:generate

# Create migration
npm run prisma:migrate

# Open Prisma Studio
npm run prisma:studio
```

## License

MIT
