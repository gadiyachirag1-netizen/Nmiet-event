# Nmiet Event

A full-stack authentication and user management system built with Node.js, Express, React, TypeScript, and PostgreSQL.

## Features

### Backend
- **Authentication**: JWT-based authentication with access and refresh tokens
- **Security**: bcrypt password hashing, httpOnly cookies, secure token handling
- **User Management**: Registration, login, logout, session introspection, profile updates
- **Address Management**: CRUD operations for shipping addresses with default address support
- **Wishlist**: Add, remove, and list wishlist items
- **Order History**: View order summaries and details
- **Role-based Access**: User roles with middleware support for admin features
- **Database**: PostgreSQL with Prisma ORM

### Frontend
- **Authentication Views**: Sign up and sign in with password validation and error handling
- **User Dashboard**: Comprehensive dashboard with multiple tabs
  - Profile management with edit capability
  - Address book with CRUD operations
  - Wishlist grid with product display
  - Order history with expandable details
- **Protected Routes**: Route guards and automatic redirects
- **Auth Context**: Client-side auth state management with httpOnly cookies
- **Token Refresh**: Automatic token refresh handling

## Tech Stack

### Backend
- Node.js
- Express.js
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT (jsonwebtoken)
- bcrypt
- cookie-parser
- CORS

### Frontend
- React 19
- TypeScript
- Vite
- React Router DOM
- Context API for state management

## Project Structure

```
nmiet-event/
├── backend/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── authController.ts
│   │   │   ├── profileController.ts
│   │   │   ├── addressController.ts
│   │   │   ├── wishlistController.ts
│   │   │   └── orderController.ts
│   │   ├── middleware/
│   │   │   └── auth.ts
│   │   ├── routes/
│   │   │   ├── authRoutes.ts
│   │   │   ├── profileRoutes.ts
│   │   │   ├── addressRoutes.ts
│   │   │   ├── wishlistRoutes.ts
│   │   │   └── orderRoutes.ts
│   │   ├── types/
│   │   │   └── express.d.ts
│   │   ├── utils/
│   │   │   ├── db.ts
│   │   │   ├── jwt.ts
│   │   │   └── validation.ts
│   │   └── index.ts
│   ├── .env
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── client.ts
│   │   ├── components/
│   │   │   ├── AddressBook.tsx
│   │   │   ├── OrderHistory.tsx
│   │   │   ├── Profile.tsx
│   │   │   ├── ProtectedRoute.tsx
│   │   │   └── Wishlist.tsx
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx
│   │   ├── pages/
│   │   │   ├── Dashboard.tsx
│   │   │   ├── Home.tsx
│   │   │   ├── Login.tsx
│   │   │   └── Register.tsx
│   │   ├── types/
│   │   │   └── index.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
└── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL
- npm or yarn

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables:
   - Update `.env` file with your database URL and JWT secrets
   - Example:
     ```
     DATABASE_URL="postgresql://user:password@localhost:5432/nmiet_event"
     JWT_ACCESS_SECRET="your-access-secret"
     JWT_REFRESH_SECRET="your-refresh-secret"
     JWT_ACCESS_EXPIRES_IN="15m"
     JWT_REFRESH_EXPIRES_IN="7d"
     PORT=3001
     NODE_ENV=development
     FRONTEND_URL="http://localhost:5173"
     ```

4. Generate Prisma client:
   ```bash
   npm run prisma:generate
   ```

5. Run database migrations:
   ```bash
   npm run prisma:migrate
   ```

6. Start the development server:
   ```bash
   npm run dev
   ```

The backend will run on `http://localhost:3001`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will run on `http://localhost:5173`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/session` - Get current session (protected)

### Profile
- `GET /api/profile` - Get user profile (protected)
- `PUT /api/profile` - Update user profile (protected)
- `POST /api/profile/change-password` - Change password (protected)

### Addresses
- `GET /api/addresses` - Get all addresses (protected)
- `GET /api/addresses/:id` - Get single address (protected)
- `POST /api/addresses` - Create address (protected)
- `PUT /api/addresses/:id` - Update address (protected)
- `DELETE /api/addresses/:id` - Delete address (protected)

### Wishlist
- `GET /api/wishlist` - Get wishlist items (protected)
- `POST /api/wishlist` - Add item to wishlist (protected)
- `DELETE /api/wishlist/:id` - Remove item from wishlist (protected)

### Orders
- `GET /api/orders` - Get all orders (protected)
- `GET /api/orders/:id` - Get single order (protected)

## Password Requirements

Passwords must meet the following criteria:
- At least 8 characters long
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character (!@#$%^&*(),.?":{}|<>)

## Security Features

- JWT access tokens (15-minute expiry)
- JWT refresh tokens (7-day expiry)
- httpOnly cookies for token storage
- bcrypt password hashing
- CORS protection
- Protected routes with authentication middleware
- Role-based access control support

## Database Schema

### User
- id, email (unique), password, firstName, lastName, role, timestamps

### RefreshToken
- id, token (unique), userId, expiresAt, createdAt

### Address
- id, userId, label, street, city, state, zipCode, country, isDefault, timestamps

### WishlistItem
- id, userId, productId, productName, productImage, price, addedAt
- Unique constraint on (userId, productId)

### Order
- id, userId, orderNumber (unique), status, total, timestamps

### OrderItem
- id, orderId, productId, productName, quantity, price

## Development

### Backend Commands
- `npm run dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:push` - Push schema changes without migrations

### Frontend Commands
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## License

ISC
