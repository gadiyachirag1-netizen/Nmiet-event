# NMIET Event Platform

A comprehensive full-stack event management platform with admin panel, product catalog, order management, and order tracking.

## Features

### Admin Panel
- **Dashboard**: Real-time analytics with charts showing sales trends, order status distribution, and KPIs
- **Product Management**: Create, read, update, delete products with image uploads and inventory management
- **Inventory Management**: Track inventory levels, adjust stock, and receive low-stock alerts
- **Order Management**: View all orders with detailed information, update order statuses, manage shipment details
- **Analytics**: Sales by period, top categories by revenue, order statistics, and more

### Customer Features
- **Product Catalog**: Browse and view products with categories and search
- **Order Placement**: Add products to cart and place orders
- **Order History**: View all placed orders with detailed information
- **Order Tracking**: Real-time tracking with status timeline, shipment details, and notifications
- **Responsive Design**: Mobile-friendly interface with responsive layouts

## Tech Stack

### Backend
- **Node.js** with **Express.js** - REST API server
- **TypeScript** - Type-safe development
- **Prisma** - ORM for database operations
- **PostgreSQL** - Relational database
- **JWT** - Authentication tokens
- **Multer** - File uploads for product images
- **bcrypt** - Password hashing

### Frontend
- **React 18** - UI library
- **TypeScript** - Type-safe frontend
- **Vite** - Fast build tool
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Recharts** - Data visualization
- **Tailwind CSS** - Styling
- **Lucide React** - Icons

## Project Structure

```
project/
├── backend/
│   ├── src/
│   │   ├── index.ts                 # Express app entry point
│   │   ├── middleware/              # Auth, error handling
│   │   ├── routes/                  # API endpoints
│   │   │   ├── auth.ts             # Authentication
│   │   │   ├── admin.ts            # Admin products & inventory
│   │   │   ├── orders.ts           # Order management
│   │   │   ├── products.ts         # Public product endpoints
│   │   │   ├── analytics.ts        # Analytics endpoints
│   │   │   └── tracking.ts         # Order tracking
│   │   ├── seed.ts                  # Database seeding
│   │   └── ...
│   ├── prisma/
│   │   └── schema.prisma            # Database schema
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Login.tsx            # Authentication page
│   │   │   ├── Signup.tsx           # Registration page
│   │   │   ├── AdminDashboard.tsx   # Admin dashboard
│   │   │   ├── AdminProducts.tsx    # Product management
│   │   │   ├── AdminOrders.tsx      # Order management
│   │   │   ├── CustomerOrders.tsx   # Customer order list
│   │   │   └── OrderTracking.tsx    # Order tracking
│   │   ├── components/
│   │   │   ├── Navigation.tsx       # Top navigation
│   │   │   └── ProtectedRoute.tsx   # Route protection
│   │   ├── context/
│   │   │   └── AuthContext.tsx      # Auth state management
│   │   ├── utils/
│   │   │   └── api.ts              # API client
│   │   ├── App.tsx                  # Main app component
│   │   ├── main.tsx                 # Entry point
│   │   └── index.css                # Global styles
│   ├── vite.config.ts
│   ├── package.json
│   └── tsconfig.json
├── package.json                      # Root workspace config
└── README.md
```

## Setup & Installation

### Prerequisites
- Node.js (v16+)
- PostgreSQL database
- npm or yarn

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd project
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or yarn install
   ```

3. **Set up environment variables**

   **Backend (.env)**:
   ```bash
   cp backend/.env.example backend/.env
   # Edit backend/.env and set your database URL and other configs
   ```

   **Frontend (.env)**:
   ```bash
   cp frontend/.env.example frontend/.env
   # Frontend should be fine with defaults
   ```

4. **Set up the database**
   ```bash
   cd backend
   npm run migrate
   npm run seed
   ```

5. **Start development servers**
   ```bash
   npm run dev
   # This starts both backend (port 5000) and frontend (port 5173)
   ```

## Database Schema

### User
- Role-based access (ADMIN, CUSTOMER)
- Email and password authentication

### Product
- Name, description, price
- Inventory tracking
- Category-based organization
- Image upload support

### Order
- Order number, total amount
- Status tracking (PENDING → CONFIRMED → PROCESSING → SHIPPED → DELIVERED)
- Customer association
- Items with quantities and prices

### OrderStatusLog
- Audit trail for status changes
- Tracks who made changes and when
- Optional change reasons

### OrderNotification
- Real-time notifications for customers
- Status updates and shipment alerts
- Read/unread status

### InventoryLog
- Tracks inventory adjustments
- Reasons for changes
- Complete history

### LowStockAlert
- Automatic alerts for low inventory
- Configurable thresholds

## API Endpoints

### Authentication
- `POST /api/auth/signup` - Register new user
- `POST /api/auth/login` - Login and get JWT token

### Admin Only
- `GET /api/admin/products` - List products
- `POST /api/admin/products` - Create product (with image)
- `PUT /api/admin/products/:id` - Update product
- `DELETE /api/admin/products/:id` - Delete product
- `POST /api/admin/inventory/adjust` - Adjust inventory
- `GET /api/admin/inventory/logs` - Inventory logs
- `GET /api/admin/low-stock-alerts` - Low stock alerts
- `GET /api/analytics/dashboard-summary` - KPI summary
- `GET /api/analytics/sales-by-period` - Sales chart data
- `GET /api/analytics/top-categories` - Category analytics
- `GET /api/analytics/order-stats` - Order statistics

### Order Management
- `GET /api/orders` - List orders (own or all if admin)
- `GET /api/orders/:id` - Get order details
- `POST /api/orders` - Create order
- `PUT /api/orders/:id/status` - Update order status (admin)
- `PUT /api/orders/:id/shipment` - Update shipment details
- `GET /api/orders/:id/history` - Order status history

### Tracking
- `GET /api/tracking/:orderId` - Get tracking info
- `GET /api/tracking/notifications/unread` - Get unread notifications

### Products (Public)
- `GET /api/products` - List products (with filters)
- `GET /api/products/:id` - Get product details
- `GET /api/products/categories` - Get product categories

## Demo Credentials

**Admin Account:**
- Email: `admin@example.com`
- Password: `admin123`

**Customer Account:**
- Email: `customer1@example.com`
- Password: `customer123`

## Key Features Implemented

✅ Admin role support with role-based middleware
✅ Admin user seeding
✅ Product CRUD with image uploads
✅ Inventory management with adjustments
✅ Order listing with filters and pagination
✅ Order status transitions with audit trail
✅ Low-stock alerts
✅ Analytics endpoints with charts
✅ Customer order tracking
✅ Protected admin routes
✅ Responsive design
✅ Real-time notifications
✅ JWT authentication

## Future Enhancements

- Email notifications for orders
- Payment integration (Razorpay, Stripe)
- Advanced search and filtering
- Product reviews and ratings
- Wishlist functionality
- Cart persistence
- Admin user management
- Report generation
- Bulk operations for products

## Development

### Build
```bash
npm run build
```

### Testing
```bash
npm test
```

### Type Checking (Frontend)
```bash
npm --workspace=frontend run build
```

## Troubleshooting

**Database connection errors**: Ensure PostgreSQL is running and DATABASE_URL is correct
**Port already in use**: Change PORT in .env for backend or proxy settings in Vite
**CORS errors**: Ensure FRONTEND_URL matches your frontend URL in backend .env
**Image upload issues**: Ensure uploads directory has write permissions

## Support

For issues or questions, please open an issue in the repository.
