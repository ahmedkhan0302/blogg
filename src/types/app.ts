export type View = 
  | 'home'
  | 'login' 
  | 'signup'
  | 'write'
  | 'trending'
  | 'search'
  | 'profile'
  | 'my-blogs'
  | 'admin'
  | 'view-blog';

export interface AppState {
  currentView: View;
  selectedBlogId: string | null;
  showInitializer: boolean;
}

export interface ViewHandlers {
  handleViewChange: (view: View) => void;
  handleViewBlog: (blogId: string) => void;
  handleLoginSuccess: () => void;
  handleWriteSuccess: () => void;
  handleWriteCancel: () => void;
  handleBackFromBlog: () => void;
}