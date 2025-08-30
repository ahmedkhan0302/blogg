# Devnovate Blog Platform

A modern blogging and article platform built with React, TypeScript, and Supabase. This platform allows users to create, manage, and engage with blog content through a clean, responsive interface.

## Features

- **User Authentication**: Sign up, login, and profile management
- **Blog Management**: Create, edit, and submit blogs for approval
- **Admin Dashboard**: Admin users can approve, reject, or manage blog posts
- **Commenting System**: Users can comment on blogs and like comments
- **Search & Filtering**: Search blogs by content and filter by tags
- **Trending System**: View trending blogs based on engagement metrics
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS v4** for styling
- **Lucide React** for icons
- **Custom UI Components** (shadcn/ui compatible)

### Backend
- **Supabase** for authentication and database
- **Hono** web framework for API endpoints
- **Deno** runtime for edge functions
- **Key-Value Store** for data persistence

## Prerequisites

Before running this project locally, make sure you have:

- **Node.js** (version 16 or higher)
- **npm** or **yarn** package manager
- **Supabase CLI** (optional, for local development)
- A **Supabase account** and project

## Getting Started

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd devnovate-blog-platform
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Environment Setup

Create a `.env` file in the root directory with the following variables:

```env
# Supabase Configuration
SUPABASE_URL=your-supabase-project-url
SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
SUPABASE_DB_URL=your-supabase-database-url
```

#### Getting Supabase Credentials:

1. Go to [Supabase Dashboard](https://supabase.com)
2. Create a new project or select an existing one
3. Navigate to **Settings** → **API**
4. Copy the following:
   - **Project URL** → `SUPABASE_URL`
   - **anon public** key → `SUPABASE_ANON_KEY`
   - **service_role secret** key → `SUPABASE_SERVICE_ROLE_KEY`
5. For database URL, go to **Settings** → **Database** and copy the connection string

### 4. Supabase Setup

#### Option A: Using Supabase CLI (Recommended for development)

1. Install Supabase CLI:
```bash
npm install -g supabase
```

2. Initialize Supabase:
```bash
supabase init
```

3. Link to your project:
```bash
supabase link --project-ref your-project-id
```

4. Push the edge functions:
```bash
supabase functions deploy make-server-aa093b69
```

#### Option B: Manual Setup

1. Go to your Supabase dashboard
2. Navigate to **Edge Functions**
3. Create a new function named `make-server-aa093b69`
4. Copy the contents of `/supabase/functions/server/index.tsx` to the function

### 5. Initialize Demo Data

Once the project is running, visit your application and:

1. Open the browser developer tools (F12)
2. Go to the Console tab
3. Run the following to initialize demo data:

```javascript
fetch('/path-to-your-supabase-function/make-server-aa093b69/init-demo', {
  method: 'POST'
}).then(r => r.json()).then(console.log);
```

Or use the built-in demo data initializer in the app interface.

### 6. Run the Development Server

```bash
npm start
# or
yarn start
```

The application will be available at `http://localhost:3000`.

## Demo Accounts

After initializing demo data, you can use these accounts:

### Admin Account
- **Email**: admin@devnovate.com
- **Password**: admin123
- **Role**: Admin (can approve/reject blogs)

### Demo User Account
- **Email**: demo@devnovate.com
- **Password**: demo123
- **Role**: User (can create and submit blogs)

## Project Structure

```
├── components/                 # React components
│   ├── auth/                  # Authentication components
│   ├── common/                # Shared components
│   ├── ui/                    # UI library components
│   └── router/                # Routing components
├── contexts/                   # React contexts
├── hooks/                     # Custom React hooks
├── styles/                    # CSS and styling files
├── supabase/                  # Supabase configuration
│   └── functions/             # Edge functions
│       └── server/            # Backend API server
├── types/                     # TypeScript type definitions
├── utils/                     # Utility functions
└── README.md                  # This file
```

## Key Components

### Authentication
- **LoginForm**: User login interface
- **SignupForm**: User registration interface
- **AuthContext**: Manages authentication state

### Blog Management
- **BlogEditor**: Rich text editor for creating blogs
- **BlogViewer**: Display individual blog posts
- **MyBlogs**: User's blog management interface

### Admin Features
- **AdminDashboard**: Admin interface for managing content
- **Pending approval system**: Blogs require admin approval before publishing

### Social Features
- **Comments**: Commenting system with likes
- **TrendingBlogs**: Shows popular content based on engagement

## API Endpoints

The backend provides RESTful API endpoints:

### Authentication
- `POST /signup` - User registration
- `GET /profile` - Get user profile
- `PUT /profile` - Update user profile

### Blogs
- `GET /blogs` - List published blogs (with pagination)
- `GET /blogs/trending` - Get trending blogs
- `GET /blogs/:id` - Get single blog
- `POST /blogs` - Create new blog
- `DELETE /blogs/:id` - Delete user's own blog
- `POST /blogs/:id/like` - Like/unlike blog

### Comments
- `GET /blogs/:id/comments` - Get blog comments
- `POST /blogs/:id/comments` - Create comment
- `DELETE /comments/:id` - Delete comment
- `POST /comments/:id/like` - Like/unlike comment

### Admin
- `GET /admin/blogs/pending` - Get pending blogs
- `POST /admin/blogs/:id/approve` - Approve blog
- `POST /admin/blogs/:id/reject` - Reject blog
- `DELETE /admin/blogs/:id` - Delete blog

## Customization

### Styling
- Tailwind CSS v4 is used for styling
- Custom CSS variables are defined in `/styles/globals.css`
- Component styles follow the design system tokens

### Adding New Features
1. Create components in the `/components` directory
2. Add API endpoints in `/supabase/functions/server/index.tsx`
3. Update types in `/types/app.ts`
4. Add routing in `/components/router/MainRouter.tsx`

## Deployment

### Frontend Deployment
The frontend can be deployed to any static hosting service:

1. Build the project:
```bash
npm run build
```

2. Deploy the `build` folder to your hosting service (Vercel, Netlify, etc.)

### Backend Deployment
The backend runs on Supabase Edge Functions and is automatically deployed when you push functions using the Supabase CLI.

## Troubleshooting

### Common Issues

1. **Authentication errors**: Verify your Supabase keys are correct
2. **CORS errors**: Ensure your domain is added to Supabase allowed origins
3. **Function not found**: Make sure edge functions are deployed correctly
4. **Comment counts not updating**: The system automatically syncs comment counts

### Development Tips

1. Use the browser developer tools to debug API calls
2. Check Supabase logs for backend errors
3. Ensure all environment variables are set correctly
4. Use the demo data initializer to get started quickly

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Check the GitHub issues
- Review the Supabase documentation
- Consult the React documentation

---

Built with ❤️ using React, TypeScript, and Supabase.