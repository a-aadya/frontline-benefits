# FrontLine Benefits 🇺🇸

A comprehensive mobile and web application helping U.S. military veterans and first responders (firefighters, EMT, paramedics, law enforcement, dispatchers) find resources, access benefits, and connect with their communities.

## Features

### 🎖️ Dual Identity Support
- Support for both veteran and first responder identities
- Personalized resource recommendations based on user profile

### 📚 1,005+ Real Verified Resources
Complete nationwide coverage across all 50 states:
- **Healthcare**: 658 facilities
- **Mental Health**: 204 facilities
- **Housing**: 60 facilities
- **Employment**: 56 facilities
- **Education**: 11 facilities
- **Financial**: 16 facilities

All facilities include:
- ✅ Real addresses
- ✅ Working phone numbers
- ✅ Official websites
- ✅ Verified from VA.gov sources

### 💬 Community Blog
- Create posts with up to 4 images
- Like and comment on posts
- Real-time updates
- Image upload support

### 🤝 Social Connect
- Find and connect with other veterans and first responders
- Send and manage friend requests
- View friend profiles

### 🔐 Secure Authentication
- User registration and login
- Persistent PostgreSQL accounts
- Biometric authentication support (mobile)
- JWT-based session management

### 🎨 Modern Design
- Dark theme (#000000 background)
- Gradient headers (#001F3F → #7f1d1d)
- Professional UI with React Native Paper
- Responsive design for web and mobile

## Tech Stack

### Frontend
- **React Native / Expo** - Cross-platform mobile development
- **React Navigation** - Navigation system
- **React Native Paper** - UI components
- **Expo Linear Gradient** - Gradient effects
- **Expo Image Picker** - Image upload functionality
- **Expo Local Authentication** - Biometric auth

### Backend
- **Node.js / Express** - RESTful API server
- **PostgreSQL** - Database (via Neon)
- **Drizzle ORM** - Type-safe database queries
- **JWT** - Authentication tokens
- **bcryptjs** - Password hashing
- **Replit Object Storage** - Image storage

## Project Structure

```
.
├── OneVeteran/              # React Native/Expo frontend
│   ├── screens/             # App screens
│   ├── components/          # Reusable components
│   ├── context/             # React context (auth, etc.)
│   ├── data/                # Static data (resources.json)
│   └── App.js               # Main app component
├── server/                  # Express backend
│   ├── index.js             # Server entry point
│   ├── blog-routes.js       # Blog API endpoints
│   ├── connect-routes.js    # Social connect endpoints
│   └── storage.ts           # Object storage utilities
├── shared/                  # Shared code
│   └── schema.ts            # Database schema (Drizzle)
├── production-server.js     # Production web server
├── start-production.sh      # Production startup script
└── package.json             # Dependencies
```

## Getting Started

### Prerequisites
- Node.js 20+
- PostgreSQL database
- Expo CLI (for mobile development)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/frontline-benefits.git
   cd frontline-benefits
   ```

2. **Install dependencies**
   ```bash
   npm install
   cd OneVeteran && npm install && cd ..
   ```

3. **Set up environment variables**
   Create a `.env` file with:
   ```env
   DATABASE_URL=your_postgresql_connection_string
   SESSION_SECRET=your_session_secret
   PORT=3001
   ```

4. **Set up database**
   ```bash
   npm run db:push
   ```

5. **Run development servers**
   ```bash
   # Terminal 1 - Backend API
   npm run server

   # Terminal 2 - Expo development server
   cd OneVeteran && npm start
   ```

## Deployment

### Web Deployment (Replit Autoscale)

**Build Command:**
```bash
npm run build
```

**Run Command:**
```bash
bash start-production.sh
```

The production server:
- Serves the Expo web build on port 5000
- Proxies API requests to the backend on port 3001
- Includes health check endpoint at `/health`

### Mobile Deployment (Expo EAS)

1. **Install EAS CLI**
   ```bash
   npm install -g eas-cli
   ```

2. **Login to Expo**
   ```bash
   cd OneVeteran
   eas login
   ```

3. **Build for iOS/Android**
   ```bash
   # iOS
   eas build --platform ios --profile preview

   # Android
   eas build --platform android --profile preview
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Blog
- `GET /api/blog/posts` - Get all posts (with pagination)
- `POST /api/blog/posts` - Create new post
- `DELETE /api/blog/posts/:id` - Delete post
- `POST /api/blog/posts/:id/like` - Like post
- `DELETE /api/blog/posts/:id/like` - Unlike post
- `GET /api/blog/posts/:id/comments` - Get comments
- `POST /api/blog/posts/:id/comments` - Add comment

### Connect
- `GET /api/connect/users` - Search users
- `GET /api/connect/friends` - Get friends list
- `POST /api/connect/friend-requests` - Send friend request
- `GET /api/connect/friend-requests` - Get pending requests
- `PUT /api/connect/friend-requests/:id` - Accept/reject request

## Database Schema

- **users** - User accounts and profiles
- **blogPosts** - Community blog posts
- **blogLikes** - Post likes
- **blogComments** - Post comments
- **friendships** - User connections
- **friendRequests** - Pending friend requests

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is licensed under the ISC License.

## Acknowledgments

- Veteran facility data sourced from official VA.gov databases
- Built with love for those who serve 🇺🇸

## Support

For issues or questions, please open an issue on GitHub.

---

**Made with ❤️ for Veterans and First Responders**
