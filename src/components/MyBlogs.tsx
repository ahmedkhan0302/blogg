import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { 
  FileText, 
  Eye, 
  Heart, 
  MessageCircle, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Plus,
  Trash2
} from 'lucide-react';
import { projectId } from '../utils/supabase/info';
import { useAuth } from '../contexts/AuthContext';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Blog {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  slug: string;
  tags: string[];
  featured_image?: string;
  status: 'pending' | 'published' | 'rejected';
  views: number;
  likes: number;
  comments_count: number;
  created_at: string;
  updated_at: string;
  published_at?: string;
  rejection_reason?: string;
}

interface MyBlogsProps {
  onWriteNew: () => void;
  onViewBlog: (blogId: string) => void;
}

export const MyBlogs: React.FC<MyBlogsProps> = ({ onWriteNew, onViewBlog }) => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [deletingBlogId, setDeletingBlogId] = useState<string | null>(null);

  const { getAuthToken } = useAuth();

  useEffect(() => {
    fetchUserBlogs();
  }, []);

  const fetchUserBlogs = async () => {
    const token = getAuthToken();
    if (!token) {
      setError('Please log in to view your blogs');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-aa093b69/user/blogs`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setBlogs(data.blogs);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to fetch blogs');
      }
    } catch (err) {
      console.error('Error fetching user blogs:', err);
      setError('Failed to load blogs');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBlog = async (blogId: string) => {
    const token = getAuthToken();
    if (!token) return;

    setDeletingBlogId(blogId);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-aa093b69/blogs/${blogId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        // Remove blog from local state
        setBlogs(prevBlogs => prevBlogs.filter(blog => blog.id !== blogId));
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to delete blog');
      }
    } catch (err) {
      console.error('Error deleting blog:', err);
      setError('Failed to delete blog');
    } finally {
      setDeletingBlogId(null);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'published':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'rejected':
        return <XCircle className="w-4 h-4 text-red-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const filterBlogs = (status?: string) => {
    if (!status || status === 'all') return blogs;
    return blogs.filter(blog => blog.status === status);
  };

  const getTabCount = (status?: string) => {
    return filterBlogs(status).length;
  };

  const renderBlogCard = (blog: Blog) => (
    <Card key={blog.id} className="hover:shadow-md transition-shadow">
      <div className="flex">
        {blog.featured_image && (
          <div className="w-32 h-32 flex-shrink-0">
            <ImageWithFallback
              src={blog.featured_image}
              alt={blog.title}
              className="w-full h-full object-cover rounded-l-lg"
            />
          </div>
        )}
        
        <div className="flex-1 p-6">
          <div className="flex items-start justify-between mb-2">
            <div className="flex items-center space-x-2">
              {getStatusIcon(blog.status)}
              <Badge className={getStatusColor(blog.status)}>
                {blog.status.charAt(0).toUpperCase() + blog.status.slice(1)}
              </Badge>
            </div>
            <span className="text-sm text-gray-500">
              {formatDate(blog.created_at)}
            </span>
          </div>

          <h3 
            className="text-lg font-semibold text-gray-900 mb-2 cursor-pointer hover:text-blue-600 line-clamp-2"
            onClick={() => blog.status === 'published' ? onViewBlog(blog.id) : undefined}
          >
            {blog.title}
          </h3>

          <p className="text-gray-600 text-sm mb-3 line-clamp-2">
            {blog.excerpt}
          </p>

          {blog.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {blog.tags.slice(0, 3).map((tag) => (
                <Badge key={tag} variant="secondary" className="text-xs">
                  {tag}
                </Badge>
              ))}
              {blog.tags.length > 3 && (
                <Badge variant="secondary" className="text-xs">
                  +{blog.tags.length - 3} more
                </Badge>
              )}
            </div>
          )}

          {blog.rejection_reason && blog.status === 'rejected' && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-3">
              <p className="text-sm text-red-700">
                <strong>Rejection reason:</strong> {blog.rejection_reason}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              {blog.status === 'published' && (
                <>
                  <div className="flex items-center space-x-1">
                    <Eye className="w-4 h-4" />
                    <span>{blog.views}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Heart className="w-4 h-4" />
                    <span>{blog.likes}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <MessageCircle className="w-4 h-4" />
                    <span>{blog.comments_count}</span>
                  </div>
                </>
              )}
            </div>

            <div className="flex items-center space-x-2">
              {blog.status === 'published' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onViewBlog(blog.id)}
                >
                  View Blog
                </Button>
              )}
              
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    disabled={deletingBlogId === blog.id}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete Blog</AlertDialogTitle>
                    <AlertDialogDescription>
                      Are you sure you want to delete "{blog.title}"? This action cannot be undone and will permanently remove the blog and all its comments.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => handleDeleteBlog(blog.id)}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      Delete
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-48" />
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <Card key={index}>
                <div className="flex">
                  <div className="w-32 h-32 bg-gray-200" />
                  <div className="flex-1 p-6 space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-1/4" />
                    <div className="h-6 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Blogs</h1>
          <p className="text-gray-600 mt-2">
            Manage your published articles and submissions
          </p>
        </div>
        <Button onClick={onWriteNew} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          Write New Blog
        </Button>
      </div>

      {error && (
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={fetchUserBlogs} variant="outline">
            Try Again
          </Button>
        </div>
      )}

      {!error && (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all" className="flex items-center space-x-2">
              <FileText className="w-4 h-4" />
              <span>All ({getTabCount()})</span>
            </TabsTrigger>
            <TabsTrigger value="published" className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4" />
              <span>Published ({getTabCount('published')})</span>
            </TabsTrigger>
            <TabsTrigger value="pending" className="flex items-center space-x-2">
              <Clock className="w-4 h-4" />
              <span>Pending ({getTabCount('pending')})</span>
            </TabsTrigger>
            <TabsTrigger value="rejected" className="flex items-center space-x-2">
              <XCircle className="w-4 h-4" />
              <span>Rejected ({getTabCount('rejected')})</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="mt-6">
            <div className="space-y-4">
              {filterBlogs().length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No blogs yet</h3>
                  <p className="text-gray-600 mb-4">Start sharing your knowledge with the community</p>
                  <Button onClick={onWriteNew} className="bg-blue-600 hover:bg-blue-700">
                    Write Your First Blog
                  </Button>
                </div>
              ) : (
                filterBlogs().map(renderBlogCard)
              )}
            </div>
          </TabsContent>

          <TabsContent value="published" className="mt-6">
            <div className="space-y-4">
              {filterBlogs('published').length === 0 ? (
                <div className="text-center py-12">
                  <CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No published blogs</h3>
                  <p className="text-gray-600">Your approved blogs will appear here</p>
                </div>
              ) : (
                filterBlogs('published').map(renderBlogCard)
              )}
            </div>
          </TabsContent>

          <TabsContent value="pending" className="mt-6">
            <div className="space-y-4">
              {filterBlogs('pending').length === 0 ? (
                <div className="text-center py-12">
                  <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No pending submissions</h3>
                  <p className="text-gray-600">Blogs awaiting admin approval will appear here</p>
                </div>
              ) : (
                <div>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                    <div className="flex items-center">
                      <Clock className="w-5 h-5 text-yellow-600 mr-2" />
                      <p className="text-yellow-800">
                        These blogs are awaiting admin approval and will be published once reviewed.
                      </p>
                    </div>
                  </div>
                  {filterBlogs('pending').map(renderBlogCard)}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="rejected" className="mt-6">
            <div className="space-y-4">
              {filterBlogs('rejected').length === 0 ? (
                <div className="text-center py-12">
                  <XCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No rejected blogs</h3>
                  <p className="text-gray-600">Rejected submissions will appear here with feedback</p>
                </div>
              ) : (
                <div>
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                    <div className="flex items-center">
                      <XCircle className="w-5 h-5 text-red-600 mr-2" />
                      <p className="text-red-800">
                        These blogs were rejected during review. Please check the feedback and consider revising.
                      </p>
                    </div>
                  </div>
                  {filterBlogs('rejected').map(renderBlogCard)}
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
};