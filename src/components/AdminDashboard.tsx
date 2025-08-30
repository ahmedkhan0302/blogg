import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Alert, AlertDescription } from './ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { 
  Shield, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Eye, 
  Trash2, 
  AlertTriangle,
  FileText,
  Calendar
} from 'lucide-react';
import { projectId } from '../utils/supabase/info';
import { useAuth } from '../contexts/AuthContext';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface PendingBlog {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  slug: string;
  author_id: string;
  author_name: string;
  tags: string[];
  featured_image?: string;
  status: string;
  views: number;
  likes: number;
  comments_count: number;
  created_at: string;
  updated_at: string;
}

export const AdminDashboard: React.FC = () => {
  const [pendingBlogs, setPendingBlogs] = useState<PendingBlog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedBlog, setSelectedBlog] = useState<PendingBlog | null>(null);
  const [showPreviewDialog, setShowPreviewDialog] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const { user, getAuthToken } = useAuth();

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchPendingBlogs();
    }
  }, [user]);

  const fetchPendingBlogs = async () => {
    const token = getAuthToken();
    if (!token) {
      setError('Authentication required');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-aa093b69/admin/blogs/pending`,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        const data = await response.json();
        setPendingBlogs(data.blogs);
      } else {
        const errorData = await response.json();
        if (response.status === 403) {
          setError('Admin access required');
        } else {
          setError(errorData.error || 'Failed to fetch pending blogs');
        }
      }
    } catch (err) {
      console.error('Error fetching pending blogs:', err);
      setError('Failed to load pending blogs');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (blogId: string) => {
    setActionLoading(true);
    const token = getAuthToken();

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-aa093b69/admin/blogs/${blogId}/approve`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        // Remove from pending list
        setPendingBlogs(prev => prev.filter(blog => blog.id !== blogId));
        setSelectedBlog(null);
        setShowPreviewDialog(false);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to approve blog');
      }
    } catch (err) {
      console.error('Error approving blog:', err);
      setError('Failed to approve blog');
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedBlog || !rejectionReason.trim()) return;

    setActionLoading(true);
    const token = getAuthToken();

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-aa093b69/admin/blogs/${selectedBlog.id}/reject`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ reason: rejectionReason })
        }
      );

      if (response.ok) {
        // Remove from pending list
        setPendingBlogs(prev => prev.filter(blog => blog.id !== selectedBlog.id));
        setSelectedBlog(null);
        setShowRejectDialog(false);
        setShowPreviewDialog(false);
        setRejectionReason('');
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to reject blog');
      }
    } catch (err) {
      console.error('Error rejecting blog:', err);
      setError('Failed to reject blog');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedBlog) return;

    setActionLoading(true);
    const token = getAuthToken();

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-aa093b69/admin/blogs/${selectedBlog.id}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (response.ok) {
        // Remove from pending list
        setPendingBlogs(prev => prev.filter(blog => blog.id !== selectedBlog.id));
        setSelectedBlog(null);
        setShowDeleteDialog(false);
        setShowPreviewDialog(false);
      } else {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to delete blog');
      }
    } catch (err) {
      console.error('Error deleting blog:', err);
      setError('Failed to delete blog');
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const openPreview = (blog: PendingBlog) => {
    setSelectedBlog(blog);
    setShowPreviewDialog(true);
  };

  if (user?.role !== 'admin') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center py-8">
              <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">Access Denied</h2>
              <p className="text-gray-600">You need admin privileges to access this dashboard.</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-64" />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <Card key={index}>
                <div className="h-48 bg-gray-200 rounded-t-lg" />
                <CardHeader>
                  <div className="h-6 bg-gray-200 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center mb-8">
        <Shield className="w-8 h-8 text-blue-600 mr-3" />
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Review and manage blog submissions
          </p>
        </div>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
            <Clock className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingBlogs.length}</div>
            <p className="text-xs text-muted-foreground">
              Blogs awaiting review
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Submissions</CardTitle>
            <FileText className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingBlogs.length}</div>
            <p className="text-xs text-muted-foreground">
              This session
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Review Time</CardTitle>
            <Calendar className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24h</div>
            <p className="text-xs text-muted-foreground">
              Target review time
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Pending Blogs */}
      {pendingBlogs.length === 0 ? (
        <div className="text-center py-12">
          <CheckCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-2xl font-semibold text-gray-900 mb-2">All caught up!</h3>
          <p className="text-gray-600">No blogs pending review at the moment.</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {pendingBlogs.map((blog) => (
            <Card key={blog.id} className="hover:shadow-lg transition-shadow">
              {blog.featured_image && (
                <div className="h-48 overflow-hidden rounded-t-lg">
                  <ImageWithFallback
                    src={blog.featured_image}
                    alt={blog.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              
              <CardHeader>
                <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
                  <span>By {blog.author_name}</span>
                  <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                    <Clock className="w-3 h-3 mr-1" />
                    Pending
                  </Badge>
                </div>
                
                <CardTitle className="line-clamp-2">{blog.title}</CardTitle>
                <CardDescription className="line-clamp-3">
                  {blog.excerpt}
                </CardDescription>
              </CardHeader>
              
              <CardContent>
                {blog.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {blog.tags.slice(0, 3).map((tag) => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
                
                <div className="text-sm text-gray-500 mb-4">
                  Submitted: {formatDate(blog.created_at)}
                </div>
                
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => openPreview(blog)}
                    className="flex-1"
                  >
                    <Eye className="w-4 h-4 mr-1" />
                    Preview
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => handleApprove(blog.id)}
                    disabled={actionLoading}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSelectedBlog(blog);
                      setShowRejectDialog(true);
                    }}
                    disabled={actionLoading}
                  >
                    <XCircle className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Preview Dialog */}
      {selectedBlog && (
        <Dialog open={showPreviewDialog} onOpenChange={setShowPreviewDialog}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Preview Blog Post</DialogTitle>
              <DialogDescription>
                Review the blog post before approving or rejecting
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              {selectedBlog.featured_image && (
                <img
                  src={selectedBlog.featured_image}
                  alt="Featured"
                  className="w-full h-64 object-cover rounded-lg"
                />
              )}
              
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{selectedBlog.title}</h1>
                  <p className="text-gray-600 mt-1">By {selectedBlog.author_name}</p>
                </div>
                <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                  Pending Review
                </Badge>
              </div>
              
              {selectedBlog.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {selectedBlog.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}
              
              {selectedBlog.excerpt && (
                <div className="bg-blue-50 border-l-4 border-blue-400 p-4">
                  <p className="text-blue-700 italic">{selectedBlog.excerpt}</p>
                </div>
              )}
              
              <div className="prose max-w-none">
                <div className="whitespace-pre-wrap">{selectedBlog.content}</div>
              </div>
              
              <div className="border-t pt-4 text-sm text-gray-500">
                Submitted on {formatDate(selectedBlog.created_at)}
              </div>
            </div>
            
            <DialogFooter className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedBlog(null);
                  setShowDeleteDialog(true);
                }}
                disabled={actionLoading}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setShowRejectDialog(true);
                }}
                disabled={actionLoading}
              >
                <XCircle className="w-4 h-4 mr-2" />
                Reject
              </Button>
              <Button
                onClick={() => handleApprove(selectedBlog.id)}
                disabled={actionLoading}
                className="bg-green-600 hover:bg-green-700"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Approve & Publish
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Reject Dialog */}
      <Dialog open={showRejectDialog} onOpenChange={setShowRejectDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Blog Post</DialogTitle>
            <DialogDescription>
              Please provide a reason for rejecting this blog post. This will help the author improve their content.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="rejection-reason">Rejection Reason</Label>
              <Textarea
                id="rejection-reason"
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Please explain why this blog post needs revision..."
                rows={4}
                className="mt-1"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowRejectDialog(false);
                setRejectionReason('');
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleReject}
              disabled={actionLoading || !rejectionReason.trim()}
              variant="destructive"
            >
              {actionLoading ? 'Rejecting...' : 'Reject Blog'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Blog Post</DialogTitle>
            <DialogDescription>
              Are you sure you want to permanently delete this blog post? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex items-center p-4 bg-red-50 border border-red-200 rounded-lg">
            <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
            <p className="text-red-800 text-sm">
              This will permanently delete the blog post and remove it from the author's submissions.
            </p>
          </div>
          
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleDelete}
              disabled={actionLoading}
              variant="destructive"
            >
              {actionLoading ? 'Deleting...' : 'Delete Permanently'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};