import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Helper function to update blog comment count
const updateBlogCommentCount = async (blogId: string) => {
  try {
    const blog = await kv.get(`blog:${blogId}`);
    if (blog) {
      const commentIds = await kv.get(`blog_comments:${blogId}`) || [];
      blog.comments_count = commentIds.length;
      await kv.set(`blog:${blogId}`, blog);
    }
  } catch (error) {
    console.log(`Error updating comment count for blog ${blogId}: ${error}`);
  }
};

// Create Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Authentication middleware for protected routes
const requireAuth = async (c: any, next: any) => {
  const accessToken = c.req.header('Authorization')?.split(' ')[1];
  if (!accessToken) {
    return c.json({ error: 'Unauthorized - No token provided' }, 401);
  }

  const { data: { user }, error } = await supabase.auth.getUser(accessToken);
  if (error || !user) {
    return c.json({ error: 'Unauthorized - Invalid token' }, 401);
  }

  c.set('user', user);
  await next();
};

// Health check endpoint
app.get("/make-server-aa093b69/health", (c) => {
  return c.json({ status: "ok" });
});

// Initialize demo data endpoint
app.post("/make-server-aa093b69/init-demo", async (c) => {
  try {
    // Create admin user
    const { data: adminUser, error: adminError } = await supabase.auth.admin.createUser({
      email: 'admin@devnovate.com',
      password: 'admin123',
      user_metadata: { name: 'Admin User', role: 'admin' },
      email_confirm: true
    });

    if (adminError && !adminError.message.includes('already registered')) {
      console.log(`Admin creation error: ${adminError.message}`);
    }

    if (adminUser?.user) {
      // Store admin profile
      await kv.set(`user:${adminUser.user.id}`, {
        id: adminUser.user.id,
        email: 'admin@devnovate.com',
        name: 'Admin User',
        role: 'admin',
        created_at: new Date().toISOString(),
        avatar_url: null
      });
    }

    // Create demo user
    const { data: demoUser, error: demoError } = await supabase.auth.admin.createUser({
      email: 'demo@devnovate.com',
      password: 'demo123',
      user_metadata: { name: 'Demo Writer', role: 'user' },
      email_confirm: true
    });

    if (demoError && !demoError.message.includes('already registered')) {
      console.log(`Demo user creation error: ${demoError.message}`);
    }

    if (demoUser?.user) {
      // Store demo user profile
      await kv.set(`user:${demoUser.user.id}`, {
        id: demoUser.user.id,
        email: 'demo@devnovate.com',
        name: 'Demo Writer',
        role: 'user',
        bio: 'A passionate developer and writer sharing insights about technology and innovation.',
        created_at: new Date().toISOString(),
        avatar_url: null
      });

      // Create sample published blogs
      const sampleBlogs = [
        {
          title: "Getting Started with React and TypeScript",
          excerpt: "Learn how to set up a modern React application with TypeScript for better type safety and developer experience.",
          content: `TypeScript has become an essential tool for modern React development. It provides static type checking that helps catch errors during development rather than runtime.

Setting up a React project with TypeScript is straightforward with Create React App:

npx create-react-app my-app --template typescript

This command creates a new React project with TypeScript configuration already set up. You'll notice .tsx files instead of .jsx files, and you can start defining interfaces for your props and state.

Here's a simple example of a TypeScript React component:

interface Props {
  name: string;
  age: number;
}

const UserCard: React.FC<Props> = ({ name, age }) => {
  return (
    <div className="user-card">
      <h2>{name}</h2>
      <p>Age: {age}</p>
    </div>
  );
};

The benefits of using TypeScript with React include:
- Better IDE support with autocomplete and error checking
- Easier refactoring and code maintenance
- Self-documenting code through type definitions
- Reduced runtime errors

Start incorporating TypeScript into your React projects today and experience the improved developer productivity!`,
          tags: ["React", "TypeScript", "Frontend", "Development"],
          featured_image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800"
        },
        {
          title: "Building Scalable APIs with Node.js and Express",
          excerpt: "Discover best practices for creating robust and scalable REST APIs using Node.js and Express framework.",
          content: `Building scalable APIs is crucial for modern web applications. Node.js and Express provide an excellent foundation for creating fast and efficient backend services.

Key Principles for Scalable APIs:

1. **Modular Architecture**
   Organize your code into modules and separate concerns properly. Use routers to organize your endpoints and middleware for common functionality.

2. **Error Handling**
   Implement comprehensive error handling to provide meaningful responses to clients and log errors for debugging.

3. **Input Validation**
   Always validate and sanitize user input to prevent security vulnerabilities and ensure data integrity.

4. **Database Optimization**
   Use proper indexing, connection pooling, and query optimization to ensure your database operations are efficient.

5. **Caching Strategy**
   Implement caching at various levels - application level, database level, and CDN level to reduce response times.

Example Express setup:

const express = require('express');
const app = express();

app.use(express.json());
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

Remember to implement proper authentication, rate limiting, and monitoring to ensure your API is production-ready.`,
          tags: ["Node.js", "Express", "API", "Backend", "Scalability"],
          featured_image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800"
        },
        {
          title: "Modern CSS Techniques for Responsive Design",
          excerpt: "Explore modern CSS features like Grid, Flexbox, and Container Queries to create truly responsive web designs.",
          content: `CSS has evolved significantly in recent years, providing developers with powerful tools to create responsive and adaptive layouts without relying heavily on JavaScript.

CSS Grid vs Flexbox:

**CSS Grid** is perfect for two-dimensional layouts:
.container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

**Flexbox** excels at one-dimensional layouts:
.navbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

Container Queries - The Future of Responsive Design:

Container queries allow components to respond to their container's size rather than the viewport size:

@container (min-width: 400px) {
  .card {
    display: flex;
    flex-direction: row;
  }
}

Modern CSS Custom Properties:

Use CSS custom properties for dynamic theming:
:root {
  --primary-color: #007bff;
  --font-size-base: 1rem;
}

.button {
  background-color: var(--primary-color);
  font-size: var(--font-size-base);
}

Logical Properties:

Use logical properties for better internationalization:
.content {
  margin-inline: auto;
  padding-block: 2rem;
}

These modern CSS techniques enable developers to create more maintainable and flexible designs that work across all device sizes and orientations.`,
          tags: ["CSS", "Responsive Design", "Frontend", "Web Development"],
          featured_image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800"
        }
      ];

      for (let i = 0; i < sampleBlogs.length; i++) {
        const blog = sampleBlogs[i];
        const blogId = crypto.randomUUID();
        const slug = blog.title.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').slice(0, 50);

        const blogData = {
          id: blogId,
          title: blog.title,
          content: blog.content,
          excerpt: blog.excerpt,
          slug: `${slug}-${blogId.slice(0, 8)}`,
          author_id: demoUser.user.id,
          author_name: 'Demo Writer',
          tags: blog.tags,
          featured_image: blog.featured_image,
          status: 'published',
          views: Math.floor(Math.random() * 500) + 100,
          likes: Math.floor(Math.random() * 50) + 10,
          comments_count: 0, // Will be updated when actual comments are added
          created_at: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
          updated_at: new Date().toISOString(),
          published_at: new Date(Date.now() - Math.random() * 25 * 24 * 60 * 60 * 1000).toISOString()
        };

        await kv.set(`blog:${blogId}`, blogData);
        
        // Add to user's blogs list
        const userBlogs = await kv.get(`user_blogs:${demoUser.user.id}`) || [];
        userBlogs.push(blogId);
        await kv.set(`user_blogs:${demoUser.user.id}`, userBlogs);

        // Add some sample comments to the first blog
        if (i === 0) {
          const sampleComments = [
            {
              content: "Great tutorial! This really helped me understand TypeScript better. Looking forward to more content like this.",
              author_name: "Admin User",
              author_id: adminUser?.user?.id || 'demo-admin'
            },
            {
              content: "Thanks for sharing this. The examples are very clear and easy to follow. The UserCard component example is particularly useful.",
              author_name: "Tech Enthusiast",
              author_id: 'demo-reader'
            }
          ];

          const commentIds = [];
          for (const commentData of sampleComments) {
            const commentId = crypto.randomUUID();
            const comment = {
              id: commentId,
              blog_id: blogId,
              author_id: commentData.author_id,
              author_name: commentData.author_name,
              content: commentData.content,
              likes: Math.floor(Math.random() * 10) + 1,
              created_at: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
              updated_at: new Date().toISOString()
            };

            await kv.set(`comment:${commentId}`, comment);
            commentIds.push(commentId);
          }

          await kv.set(`blog_comments:${blogId}`, commentIds);
          // Update the actual comment count to match real comments
          await updateBlogCommentCount(blogId);
        }
      }
    }

    return c.json({ 
      message: 'Demo data initialized successfully',
      credentials: {
        admin: { email: 'admin@devnovate.com', password: 'admin123' },
        demo: { email: 'demo@devnovate.com', password: 'demo123' }
      }
    });
  } catch (error) {
    console.log(`Demo data initialization error: ${error}`);
    return c.json({ error: 'Failed to initialize demo data' }, 500);
  }
});

// User signup endpoint
app.post("/make-server-aa093b69/signup", async (c) => {
  try {
    const { email, password, name } = await c.req.json();

    if (!email || !password || !name) {
      return c.json({ error: 'Email, password, and name are required' }, 400);
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, role: 'user' },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log(`Signup error: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    // Store user profile in KV store
    await kv.set(`user:${data.user.id}`, {
      id: data.user.id,
      email: data.user.email,
      name: data.user.user_metadata.name,
      role: data.user.user_metadata.role || 'user',
      created_at: new Date().toISOString(),
      avatar_url: null
    });

    return c.json({ 
      message: 'User created successfully',
      user: {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata.name
      }
    });
  } catch (error) {
    console.log(`Signup error: ${error}`);
    return c.json({ error: 'Failed to create user' }, 500);
  }
});

// Get user profile endpoint
app.get("/make-server-aa093b69/profile", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const profile = await kv.get(`user:${user.id}`);
    
    if (!profile) {
      return c.json({ error: 'Profile not found' }, 404);
    }

    return c.json({ profile });
  } catch (error) {
    console.log(`Profile fetch error: ${error}`);
    return c.json({ error: 'Failed to fetch profile' }, 500);
  }
});

// Update user profile endpoint
app.put("/make-server-aa093b69/profile", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const { name, bio, avatar_url } = await c.req.json();

    const existingProfile = await kv.get(`user:${user.id}`);
    if (!existingProfile) {
      return c.json({ error: 'Profile not found' }, 404);
    }

    const updatedProfile = {
      ...existingProfile,
      name: name || existingProfile.name,
      bio: bio !== undefined ? bio : existingProfile.bio,
      avatar_url: avatar_url !== undefined ? avatar_url : existingProfile.avatar_url,
      updated_at: new Date().toISOString()
    };

    await kv.set(`user:${user.id}`, updatedProfile);

    return c.json({ profile: updatedProfile });
  } catch (error) {
    console.log(`Profile update error: ${error}`);
    return c.json({ error: 'Failed to update profile' }, 500);
  }
});

// Create blog post endpoint
app.post("/make-server-aa093b69/blogs", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const { title, content, excerpt, tags, featured_image } = await c.req.json();

    if (!title || !content) {
      return c.json({ error: 'Title and content are required' }, 400);
    }

    const blogId = crypto.randomUUID();
    const slug = title.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').slice(0, 50);

    const blog = {
      id: blogId,
      title,
      content,
      excerpt: excerpt || content.substring(0, 150) + '...',
      slug: `${slug}-${blogId.slice(0, 8)}`,
      author_id: user.id,
      author_name: user.user_metadata?.name || 'Unknown Author',
      tags: tags || [],
      featured_image: featured_image || null,
      status: 'pending',
      views: 0,
      likes: 0,
      comments_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      published_at: null
    };

    await kv.set(`blog:${blogId}`, blog);
    
    // Add to user's blogs list
    const userBlogs = await kv.get(`user_blogs:${user.id}`) || [];
    userBlogs.push(blogId);
    await kv.set(`user_blogs:${user.id}`, userBlogs);

    // Add to pending blogs list for admin
    const pendingBlogs = await kv.get('pending_blogs') || [];
    pendingBlogs.push(blogId);
    await kv.set('pending_blogs', pendingBlogs);

    return c.json({ message: 'Blog submitted successfully', blog });
  } catch (error) {
    console.log(`Blog creation error: ${error}`);
    return c.json({ error: 'Failed to create blog' }, 500);
  }
});

// Get published blogs endpoint
app.get("/make-server-aa093b69/blogs", async (c) => {
  try {
    const { page = '1', limit = '10', search = '', tag = '' } = c.req.query();
    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    
    // Get all blog IDs that are published
    const allBlogs = await kv.getByPrefix('blog:');
    const publishedBlogs = allBlogs
      .filter(blog => blog.status === 'published')
      .filter(blog => {
        if (search) {
          return blog.title.toLowerCase().includes(search.toLowerCase()) ||
                 blog.content.toLowerCase().includes(search.toLowerCase());
        }
        return true;
      })
      .filter(blog => {
        if (tag) {
          return blog.tags.includes(tag);
        }
        return true;
      })
      .sort((a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime());

    const total = publishedBlogs.length;
    const startIndex = (pageNum - 1) * limitNum;
    const endIndex = startIndex + limitNum;
    const blogs = publishedBlogs.slice(startIndex, endIndex);

    return c.json({ 
      blogs, 
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    console.log(`Blogs fetch error: ${error}`);
    return c.json({ error: 'Failed to fetch blogs' }, 500);
  }
});

// Get trending blogs endpoint
app.get("/make-server-aa093b69/blogs/trending", async (c) => {
  try {
    const allBlogs = await kv.getByPrefix('blog:');
    const trendingBlogs = allBlogs
      .filter(blog => blog.status === 'published')
      .sort((a, b) => (b.likes + b.comments_count) - (a.likes + a.comments_count))
      .slice(0, 5);

    return c.json({ blogs: trendingBlogs });
  } catch (error) {
    console.log(`Trending blogs fetch error: ${error}`);
    return c.json({ error: 'Failed to fetch trending blogs' }, 500);
  }
});

// Get single blog endpoint
app.get("/make-server-aa093b69/blogs/:id", async (c) => {
  try {
    const blogId = c.req.param('id');
    const blog = await kv.get(`blog:${blogId}`);

    if (!blog || blog.status !== 'published') {
      return c.json({ error: 'Blog not found' }, 404);
    }

    // Increment views
    blog.views += 1;
    await kv.set(`blog:${blogId}`, blog);

    // Ensure comment count is accurate
    await updateBlogCommentCount(blogId);
    const updatedBlog = await kv.get(`blog:${blogId}`);

    return c.json({ blog: updatedBlog });
  } catch (error) {
    console.log(`Blog fetch error: ${error}`);
    return c.json({ error: 'Failed to fetch blog' }, 500);
  }
});

// Get user's blogs endpoint
app.get("/make-server-aa093b69/user/blogs", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const userBlogIds = await kv.get(`user_blogs:${user.id}`) || [];
    
    const blogs = [];
    for (const blogId of userBlogIds) {
      const blog = await kv.get(`blog:${blogId}`);
      if (blog) {
        // Ensure comment count is accurate
        await updateBlogCommentCount(blogId);
        const updatedBlog = await kv.get(`blog:${blogId}`);
        blogs.push(updatedBlog);
      }
    }

    // Sort by creation date (newest first)
    blogs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return c.json({ blogs });
  } catch (error) {
    console.log(`User blogs fetch error: ${error}`);
    return c.json({ error: 'Failed to fetch user blogs' }, 500);
  }
});

// Like blog endpoint
app.post("/make-server-aa093b69/blogs/:id/like", requireAuth, async (c) => {
  try {
    const blogId = c.req.param('id');
    const user = c.get('user');

    const blog = await kv.get(`blog:${blogId}`);
    if (!blog || blog.status !== 'published') {
      return c.json({ error: 'Blog not found' }, 404);
    }

    // Check if user already liked
    const userLikes = await kv.get(`user_likes:${user.id}`) || [];
    const hasLiked = userLikes.includes(blogId);

    if (hasLiked) {
      // Unlike
      blog.likes -= 1;
      const updatedLikes = userLikes.filter(id => id !== blogId);
      await kv.set(`user_likes:${user.id}`, updatedLikes);
    } else {
      // Like
      blog.likes += 1;
      userLikes.push(blogId);
      await kv.set(`user_likes:${user.id}`, userLikes);
    }

    await kv.set(`blog:${blogId}`, blog);

    return c.json({ 
      likes: blog.likes, 
      hasLiked: !hasLiked 
    });
  } catch (error) {
    console.log(`Blog like error: ${error}`);
    return c.json({ error: 'Failed to toggle like' }, 500);
  }
});

// Admin endpoints
app.get("/make-server-aa093b69/admin/blogs/pending", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const userProfile = await kv.get(`user:${user.id}`);
    
    if (userProfile?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin access required' }, 403);
    }

    const pendingBlogIds = await kv.get('pending_blogs') || [];
    const blogs = [];
    
    for (const blogId of pendingBlogIds) {
      const blog = await kv.get(`blog:${blogId}`);
      if (blog && blog.status === 'pending') {
        blogs.push(blog);
      }
    }

    // Sort by creation date (newest first)
    blogs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return c.json({ blogs });
  } catch (error) {
    console.log(`Admin pending blogs fetch error: ${error}`);
    return c.json({ error: 'Failed to fetch pending blogs' }, 500);
  }
});

app.post("/make-server-aa093b69/admin/blogs/:id/approve", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const userProfile = await kv.get(`user:${user.id}`);
    
    if (userProfile?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin access required' }, 403);
    }

    const blogId = c.req.param('id');
    const blog = await kv.get(`blog:${blogId}`);

    if (!blog) {
      return c.json({ error: 'Blog not found' }, 404);
    }

    blog.status = 'published';
    blog.published_at = new Date().toISOString();
    await kv.set(`blog:${blogId}`, blog);

    // Remove from pending list
    const pendingBlogs = await kv.get('pending_blogs') || [];
    const updatedPending = pendingBlogs.filter(id => id !== blogId);
    await kv.set('pending_blogs', updatedPending);

    return c.json({ message: 'Blog approved successfully', blog });
  } catch (error) {
    console.log(`Blog approval error: ${error}`);
    return c.json({ error: 'Failed to approve blog' }, 500);
  }
});

app.post("/make-server-aa093b69/admin/blogs/:id/reject", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const userProfile = await kv.get(`user:${user.id}`);
    
    if (userProfile?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin access required' }, 403);
    }

    const blogId = c.req.param('id');
    const { reason } = await c.req.json();
    const blog = await kv.get(`blog:${blogId}`);

    if (!blog) {
      return c.json({ error: 'Blog not found' }, 404);
    }

    blog.status = 'rejected';
    blog.rejection_reason = reason;
    await kv.set(`blog:${blogId}`, blog);

    // Remove from pending list
    const pendingBlogs = await kv.get('pending_blogs') || [];
    const updatedPending = pendingBlogs.filter(id => id !== blogId);
    await kv.set('pending_blogs', updatedPending);

    return c.json({ message: 'Blog rejected successfully', blog });
  } catch (error) {
    console.log(`Blog rejection error: ${error}`);
    return c.json({ error: 'Failed to reject blog' }, 500);
  }
});

app.delete("/make-server-aa093b69/admin/blogs/:id", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const userProfile = await kv.get(`user:${user.id}`);
    
    if (userProfile?.role !== 'admin') {
      return c.json({ error: 'Forbidden - Admin access required' }, 403);
    }

    const blogId = c.req.param('id');
    const blog = await kv.get(`blog:${blogId}`);

    if (!blog) {
      return c.json({ error: 'Blog not found' }, 404);
    }

    // Remove blog
    await kv.del(`blog:${blogId}`);

    // Remove from user's blogs list
    const userBlogIds = await kv.get(`user_blogs:${blog.author_id}`) || [];
    const updatedUserBlogs = userBlogIds.filter(id => id !== blogId);
    await kv.set(`user_blogs:${blog.author_id}`, updatedUserBlogs);

    // Clean up comments
    const commentsIds = await kv.get(`blog_comments:${blogId}`) || [];
    for (const commentId of commentsIds) {
      await kv.del(`comment:${commentId}`);
    }
    await kv.del(`blog_comments:${blogId}`);

    return c.json({ message: 'Blog deleted successfully' });
  } catch (error) {
    console.log(`Blog deletion error: ${error}`);
    return c.json({ error: 'Failed to delete blog' }, 500);
  }
});

// Delete user's own blog endpoint
app.delete("/make-server-aa093b69/blogs/:id", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const blogId = c.req.param('id');
    const blog = await kv.get(`blog:${blogId}`);

    if (!blog) {
      return c.json({ error: 'Blog not found' }, 404);
    }

    // Check if user owns this blog
    if (blog.author_id !== user.id) {
      return c.json({ error: 'Forbidden - You can only delete your own blogs' }, 403);
    }

    // Remove blog
    await kv.del(`blog:${blogId}`);

    // Remove from user's blogs list
    const userBlogIds = await kv.get(`user_blogs:${user.id}`) || [];
    const updatedUserBlogs = userBlogIds.filter(id => id !== blogId);
    await kv.set(`user_blogs:${user.id}`, updatedUserBlogs);

    // Remove from pending list if it exists
    const pendingBlogs = await kv.get('pending_blogs') || [];
    const updatedPending = pendingBlogs.filter(id => id !== blogId);
    await kv.set('pending_blogs', updatedPending);

    // Clean up comments for this blog
    const commentsIds = await kv.get(`blog_comments:${blogId}`) || [];
    for (const commentId of commentsIds) {
      await kv.del(`comment:${commentId}`);
    }
    await kv.del(`blog_comments:${blogId}`);

    return c.json({ message: 'Blog deleted successfully' });
  } catch (error) {
    console.log(`Blog deletion error: ${error}`);
    return c.json({ error: 'Failed to delete blog' }, 500);
  }
});

// Comments endpoints

// Get comments for a blog
app.get("/make-server-aa093b69/blogs/:id/comments", async (c) => {
  try {
    const blogId = c.req.param('id');
    const commentIds = await kv.get(`blog_comments:${blogId}`) || [];
    
    const comments = [];
    for (const commentId of commentIds) {
      const comment = await kv.get(`comment:${commentId}`);
      if (comment) {
        comments.push(comment);
      }
    }

    // Sort by creation date (newest first)
    comments.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

    return c.json({ comments });
  } catch (error) {
    console.log(`Comments fetch error: ${error}`);
    return c.json({ error: 'Failed to fetch comments' }, 500);
  }
});

// Create a comment
app.post("/make-server-aa093b69/blogs/:id/comments", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const blogId = c.req.param('id');
    const { content } = await c.req.json();

    if (!content || !content.trim()) {
      return c.json({ error: 'Comment content is required' }, 400);
    }

    // Check if blog exists
    const blog = await kv.get(`blog:${blogId}`);
    if (!blog) {
      return c.json({ error: 'Blog not found' }, 404);
    }

    const commentId = crypto.randomUUID();
    const userProfile = await kv.get(`user:${user.id}`);
    
    const comment = {
      id: commentId,
      blog_id: blogId,
      author_id: user.id,
      author_name: userProfile?.name || user.user_metadata?.name || 'Unknown Author',
      content: content.trim(),
      likes: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Save comment
    await kv.set(`comment:${commentId}`, comment);

    // Add comment to blog's comment list
    const blogComments = await kv.get(`blog_comments:${blogId}`) || [];
    blogComments.push(commentId);
    await kv.set(`blog_comments:${blogId}`, blogComments);

    // Update blog comment count
    await updateBlogCommentCount(blogId);

    return c.json({ comment });
  } catch (error) {
    console.log(`Comment creation error: ${error}`);
    return c.json({ error: 'Failed to create comment' }, 500);
  }
});

// Like comment endpoint
app.post("/make-server-aa093b69/comments/:id/like", requireAuth, async (c) => {
  try {
    const commentId = c.req.param('id');
    const user = c.get('user');

    const comment = await kv.get(`comment:${commentId}`);
    if (!comment) {
      return c.json({ error: 'Comment not found' }, 404);
    }

    // Check if user already liked this comment
    const userCommentLikes = await kv.get(`user_comment_likes:${user.id}`) || [];
    const hasLiked = userCommentLikes.includes(commentId);

    if (hasLiked) {
      // Unlike
      comment.likes -= 1;
      const updatedLikes = userCommentLikes.filter(id => id !== commentId);
      await kv.set(`user_comment_likes:${user.id}`, updatedLikes);
    } else {
      // Like
      comment.likes += 1;
      userCommentLikes.push(commentId);
      await kv.set(`user_comment_likes:${user.id}`, userCommentLikes);
    }

    await kv.set(`comment:${commentId}`, comment);

    return c.json({ 
      likes: comment.likes,
      hasLiked: !hasLiked
    });
  } catch (error) {
    console.log(`Comment like error: ${error}`);
    return c.json({ error: 'Failed to toggle comment like' }, 500);
  }
});

// Delete comment endpoint
app.delete("/make-server-aa093b69/comments/:id", requireAuth, async (c) => {
  try {
    const user = c.get('user');
    const commentId = c.req.param('id');
    const comment = await kv.get(`comment:${commentId}`);

    if (!comment) {
      return c.json({ error: 'Comment not found' }, 404);
    }

    // Check if user owns this comment
    if (comment.author_id !== user.id) {
      return c.json({ error: 'Forbidden - You can only delete your own comments' }, 403);
    }

    const blogId = comment.blog_id;

    // Remove comment
    await kv.del(`comment:${commentId}`);

    // Remove from blog's comment list
    const blogComments = await kv.get(`blog_comments:${blogId}`) || [];
    const updatedComments = blogComments.filter(id => id !== commentId);
    await kv.set(`blog_comments:${blogId}`, updatedComments);

    // Update blog comment count
    await updateBlogCommentCount(blogId);

    return c.json({ message: 'Comment deleted successfully' });
  } catch (error) {
    console.log(`Comment deletion error: ${error}`);
    return c.json({ error: 'Failed to delete comment' }, 500);
  }
});

// Start the server
Deno.serve(app.fetch);