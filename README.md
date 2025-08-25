# ChatMate Revamp API

A robust Express.js API built with TypeScript and MongoDB for the ChatMate application.

## Features

- 🚀 Express.js with TypeScript
- 🗄️ MongoDB with Mongoose ODM
- 🔐 JWT Authentication & Authorization
- 🛡️ Security middleware (Helmet, CORS)
- ✅ Input validation with express-validator
- 📝 Request logging with Morgan
- 🔄 Hot reload with Nodemon
- 🏗️ Clean architecture with separation of concerns

## Project Structure

```
src/
├── config/          # Database configuration
├── controllers/     # Route controllers
├── middleware/      # Custom middleware
├── models/          # Mongoose models
├── routes/          # API routes
├── types/           # TypeScript type definitions
├── utils/           # Utility functions
└── index.ts         # Application entry point
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud)
- Yarn package manager

### Installation

1. Install dependencies:

```bash
yarn install
```

2. Create environment file:

```bash
cp env.example .env
```

3. Update the `.env` file with your configuration:

```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/chatmate-revamp
JWT_SECRET=your-super-secret-jwt-key-here
JWT_REFRESH_SECRET=your-super-secret-refresh-jwt-key-here
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
```

4. Start the development server:

```bash
yarn dev
```

The server will start on `http://localhost:3000`

### Available Scripts

- `yarn dev` - Start development server with hot reload
- `yarn build` - Build the project for production
- `yarn start` - Start production server
- `yarn lint` - Run ESLint
- `yarn lint:fix` - Fix ESLint errors

## API Endpoints

### Authentication Routes

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile (Protected)
- `POST /api/auth/refresh` - Refresh access token using refresh token
- `POST /api/auth/logout` - Logout user and invalidate refresh token (Protected)

### User Routes

- `GET /api/users` - Get all users (Admin only)
- `GET /api/users/:id` - Get user by ID (Protected)
- `PUT /api/users/:id` - Update user (Protected)
- `DELETE /api/users/:id` - Delete user (Admin only)

### Health Check

- `GET /health` - Server health check

## Authentication

The API uses JWT (JSON Web Tokens) for authentication with a dual-token system:

- **Access Token**: Short-lived (30 minutes) for API requests
- **Refresh Token**: Long-lived (30 days) for obtaining new access tokens

### Using Tokens

Include the access token in the Authorization header:

```
Authorization: Bearer <your-access-token>
```

### Token Refresh Flow

1. When access token expires, use the refresh token to get new tokens:

```bash
POST /api/auth/refresh
{
  "refreshToken": "your-refresh-token"
}
```

2. The response will include new access and refresh tokens
3. Update your stored tokens and retry the original request

## Error Handling

The API includes comprehensive error handling with:

- Custom error classes
- Mongoose error handling
- JWT error handling
- Validation error handling
- Global error middleware

## Security Features

- Helmet for security headers
- CORS configuration
- Password hashing with bcrypt
- JWT token authentication
- Input validation and sanitization
- Rate limiting ready (can be added)

## Development

### Code Style

- Use arrow functions for consistency
- Add helpful but concise comments
- Follow TypeScript best practices
- Use async/await for asynchronous operations

### Database

The application uses MongoDB with Mongoose ODM. Models include:

- User model with authentication features (username-based)
- Soft delete functionality
- Validation and middleware hooks

## Production Deployment

1. Build the project:

```bash
yarn build
```

2. Set production environment variables
3. Start the production server:

```bash
yarn start
```

## Contributing

1. Follow the existing code style
2. Add appropriate error handling
3. Include input validation
4. Write clear, concise comments
5. Test your changes thoroughly
