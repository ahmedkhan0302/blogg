import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Heart, MessageCircle, Eye, TrendingUp } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface TrendingBlog {
  id: string;
  title: string;
  excerpt: string;
  author_name: string;
  tags: string[];
  featured_image?: string;
  views: number;
  likes: number;
  comments_count: number;
  published_at: string;
}

interface TrendingBlogsProps {
  onViewBlog: (blogId: string) => void;
}

export const TrendingBlogs: React.FC<TrendingBlogsProps> = ({ onViewBlog }) => {
  const [blogs, setBlogs] = useState<TrendingBlog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTrendingBlogs();
  }, []);

  const fetchTrendingBlogs = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-aa093b69/blogs/trending`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setBlogs(data.blogs);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to fetch trending blogs');
      }
    } catch (err) {
      console.error('Error fetching trending blogs:', err);
      setError('Failed to load trending blogs');
    } finally {
      setLoading(false);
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

  const getTrendingScore = (blog: TrendingBlog) => {
    return blog.likes + blog.comments_count + Math.floor(blog.views / 10);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Trending Blogs</h1>
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-1/3 mx-auto" />
          </div>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="animate-pulse">
              <div className="h-48 bg-gray-200 rounded-t-lg" />
              <CardHeader>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                <div className="h-3 bg-gray-200 rounded w-1/2" />
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="h-3 bg-gray-200 rounded" />
                  <div className="h-3 bg-gray-200 rounded w-5/6" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="text-center py-12">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={fetchTrendingBlogs} variant="outline">
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="flex items-center justify-center mb-4">
          <TrendingUp className="w-8 h-8 text-orange-500 mr-3" />
          <h1 className="text-3xl font-bold text-gray-900">Trending Blogs</h1>
        </div>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Discover the most popular and engaging content from our community
        </p>
      </div>

      {blogs.length === 0 ? (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-12 h-12 text-gray-400" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">No trending blogs yet</h2>
          <p className="text-gray-600">Check back later for popular content from the community!</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Featured Trending Blog */}
          {blogs[0] && (
            <Card className="overflow-hidden hover:shadow-xl transition-shadow cursor-pointer">
              <div className="md:flex">
                {blogs[0].featured_image && (
                  <div className="md:w-1/2 h-64 md:h-auto">
                    <ImageWithFallback
                      src={blogs[0].featured_image}
                      alt={blogs[0].title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                
                <div className={`${blogs[0].featured_image ? 'md:w-1/2' : 'w-full'} p-6`}>
                  <div className="flex items-center mb-4">
                    <Badge className="bg-orange-100 text-orange-800 border-orange-200">
                      #1 Trending
                    </Badge>
                    <div className="ml-3 flex items-center text-sm text-orange-600">
                      <TrendingUp className="w-4 h-4 mr-1" />
                      {getTrendingScore(blogs[0])} points
                    </div>
                  </div>
                  
                  <h2 
                    className="text-2xl font-bold text-gray-900 mb-3 hover:text-blue-600 transition-colors cursor-pointer"
                    onClick={() => onViewBlog(blogs[0].id)}
                  >
                    {blogs[0].title}
                  </h2>
                  
                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {blogs[0].excerpt}
                  </p>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    {blogs[0].tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="text-sm text-gray-500">
                      By {blogs[0].author_name} • {formatDate(blogs[0].published_at)}
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Heart className="w-4 h-4" />
                        <span>{blogs[0].likes}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <MessageCircle className="w-4 h-4" />
                        <span>{blogs[0].comments_count}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Eye className="w-4 h-4" />
                        <span>{blogs[0].views}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Other Trending Blogs */}
          {blogs.length > 1 && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {blogs.slice(1).map((blog, index) => (
                <Card key={blog.id} className="hover:shadow-lg transition-shadow cursor-pointer group">
                  <div className="relative">
                    {blog.featured_image && (
                      <div className="h-48 overflow-hidden rounded-t-lg">
                        <ImageWithFallback
                          src={blog.featured_image}
                          alt={blog.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    )}
                    
                    <div className="absolute top-3 left-3">
                      <Badge className="bg-orange-100 text-orange-800 border-orange-200">
                        #{index + 2}
                      </Badge>
                    </div>
                  </div>
                  
                  <CardHeader>
                    <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
                      <span>By {blog.author_name}</span>
                      <div className="flex items-center text-orange-600">
                        <TrendingUp className="w-3 h-3 mr-1" />
                        {getTrendingScore(blog)}
                      </div>
                    </div>
                    
                    <h3 
                      className="text-lg font-semibold group-hover:text-blue-600 transition-colors line-clamp-2"
                      onClick={() => onViewBlog(blog.id)}
                    >
                      {blog.title}
                    </h3>
                    
                    <p className="text-gray-600 text-sm line-clamp-3">
                      {blog.excerpt}
                    </p>
                  </CardHeader>
                  
                  <CardContent>
                    {blog.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {blog.tags.slice(0, 2).map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-1">
                          <Heart className="w-4 h-4" />
                          <span>{blog.likes}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <MessageCircle className="w-4 h-4" />
                          <span>{blog.comments_count}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-1">
                        <Eye className="w-4 h-4" />
                        <span>{blog.views}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};