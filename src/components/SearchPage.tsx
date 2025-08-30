import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Heart, MessageCircle, Eye, Search, Filter } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { useAuth } from '../contexts/AuthContext';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface Blog {
  id: string;
  title: string;
  excerpt: string;
  slug: string;
  author_name: string;
  tags: string[];
  featured_image?: string;
  views: number;
  likes: number;
  comments_count: number;
  published_at: string;
}

interface SearchPageProps {
  onViewBlog: (blogId: string) => void;
}

export const SearchPage: React.FC<SearchPageProps> = ({ onViewBlog }) => {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('all-tags');
  const [availableTags, setAvailableTags] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasSearched, setHasSearched] = useState(false);
  const { user, getAuthToken } = useAuth();

  useEffect(() => {
    // Load available tags on component mount
    loadAvailableTags();
  }, []);

  const loadAvailableTags = async () => {
    try {
      // First fetch some blogs to get available tags
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-aa093b69/blogs?limit=100`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        const allTags = data.blogs.reduce((tags: string[], blog: Blog) => {
          return [...tags, ...blog.tags];
        }, []);
        const uniqueTags = Array.from(new Set(allTags)).sort();
        setAvailableTags(uniqueTags);
      }
    } catch (error) {
      console.error('Error loading tags:', error);
    }
  };

  const searchBlogs = async (page = 1) => {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '9'
      });

      if (searchQuery.trim()) {
        params.append('search', searchQuery.trim());
      }
      
      if (selectedTag && selectedTag !== 'all-tags') {
        params.append('tag', selectedTag);
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-aa093b69/blogs?${params}`,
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
        setCurrentPage(data.pagination.page);
        setTotalPages(data.pagination.pages);
        setHasSearched(true);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Search failed');
      }
    } catch (err) {
      console.error('Error searching blogs:', err);
      setError('Search failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    searchBlogs(1);
  };

  const handleTagFilter = (tag: string) => {
    setSelectedTag(tag);
    setCurrentPage(1);
    searchBlogs(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    searchBlogs(page);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedTag('all-tags');
    setBlogs([]);
    setHasSearched(false);
    setCurrentPage(1);
  };

  const handleLike = async (blogId: string) => {
    if (!user) return;

    const token = getAuthToken();
    if (!token) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-aa093b69/blogs/${blogId}/like`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setBlogs(prevBlogs =>
          prevBlogs.map(blog =>
            blog.id === blogId
              ? { ...blog, likes: data.likes }
              : blog
          )
        );
      }
    } catch (error) {
      console.error('Error liking blog:', error);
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

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pages = [];
    const maxVisiblePages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <Button
          key={i}
          variant={i === currentPage ? "default" : "outline"}
          size="sm"
          onClick={() => handlePageChange(i)}
          disabled={loading}
        >
          {i}
        </Button>
      );
    }

    return (
      <div className="flex items-center justify-center space-x-2 mt-8">
        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={currentPage === 1 || loading}
        >
          Previous
        </Button>
        {pages}
        <Button
          variant="outline"
          size="sm"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={currentPage === totalPages || loading}
        >
          Next
        </Button>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-4">
          <Search className="w-8 h-8 text-blue-500 mr-3" />
          <h1 className="text-3xl font-bold text-gray-900">Search Blogs</h1>
        </div>
        <p className="text-lg text-gray-600">
          Find articles, tutorials, and insights on topics that interest you
        </p>
      </div>

      {/* Search Form */}
      <Card className="mb-8">
        <CardContent className="pt-6">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search for blogs, topics, or keywords..."
                  className="w-full"
                />
              </div>
              
              <Select value={selectedTag} onValueChange={setSelectedTag}>
                <SelectTrigger className="md:w-48">
                  <SelectValue placeholder="Filter by tag" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-tags">All tags</SelectItem>
                  {availableTags.map((tag) => (
                    <SelectItem key={tag} value={tag}>
                      {tag}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button type="submit" disabled={loading} className="md:w-auto">
                {loading ? (
                  <>
                    <Search className="w-4 h-4 mr-2 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 mr-2" />
                    Search
                  </>
                )}
              </Button>
            </div>

            {(searchQuery || (selectedTag && selectedTag !== 'all-tags')) && (
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Filter className="w-4 h-4" />
                  <span>Active filters:</span>
                  {searchQuery && (
                    <Badge variant="secondary">Query: "{searchQuery}"</Badge>
                  )}
                  {selectedTag && selectedTag !== 'all-tags' && (
                    <Badge variant="secondary">Tag: {selectedTag}</Badge>
                  )}
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearFilters}
                >
                  Clear filters
                </Button>
              </div>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Results */}
      {error && (
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={() => searchBlogs(currentPage)} variant="outline">
            Try Again
          </Button>
        </div>
      )}

      {!hasSearched && !loading && (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-12 h-12 text-gray-400" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">Start your search</h2>
          <p className="text-gray-600">Enter keywords or select a tag to find relevant blogs</p>
        </div>
      )}

      {hasSearched && blogs.length === 0 && !loading && (
        <div className="text-center py-12">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Search className="w-12 h-12 text-gray-400" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900 mb-2">No blogs found</h2>
          <p className="text-gray-600">Try adjusting your search terms or filters</p>
        </div>
      )}

      {blogs.length > 0 && (
        <>
          <div className="mb-6">
            <p className="text-sm text-gray-600">
              Showing page {currentPage} of {totalPages} ({blogs.length} results)
            </p>
          </div>
          
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {blogs.map((blog) => (
              <Card key={blog.id} className="hover:shadow-lg transition-shadow cursor-pointer group">
                {blog.featured_image && (
                  <div className="h-48 overflow-hidden rounded-t-lg">
                    <ImageWithFallback
                      src={blog.featured_image}
                      alt={blog.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                )}
                
                <CardHeader>
                  <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
                    <span>By {blog.author_name}</span>
                    <span>{formatDate(blog.published_at)}</span>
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
                      {blog.tags.slice(0, 3).map((tag) => (
                        <Badge 
                          key={tag} 
                          variant="secondary" 
                          className="text-xs cursor-pointer hover:bg-blue-100"
                          onClick={() => handleTagFilter(tag)}
                        >
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center space-x-4">
                      <button
                        onClick={() => handleLike(blog.id)}
                        className={`flex items-center space-x-1 hover:text-red-500 transition-colors ${
                          user ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
                        }`}
                        disabled={!user}
                      >
                        <Heart className="w-4 h-4" />
                        <span>{blog.likes}</span>
                      </button>
                      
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

          {renderPagination()}
        </>
      )}
    </div>
  );
};