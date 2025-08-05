import React, { useState, useEffect } from 'react';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Auth context
const AuthContext = React.createContext();

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchCurrentUser();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchCurrentUser = async () => {
    try {
      const response = await axios.get(`${API}/me`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUser(response.data);
    } catch (error) {
      console.error('Error fetching user:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    try {
      const response = await axios.post(`${API}/login`, { username, password });
      const { access_token } = response.data;
      localStorage.setItem('token', access_token);
      setToken(access_token);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Login failed' };
    }
  };

  const register = async (userData) => {
    try {
      const response = await axios.post(`${API}/register`, userData);
      const { access_token } = response.data;
      localStorage.setItem('token', access_token);
      setToken(access_token);
      return { success: true };
    } catch (error) {
      return { success: false, error: error.response?.data?.detail || 'Registration failed' };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ token, user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => React.useContext(AuthContext);

// Login/Register Component
export const AuthForm = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    display_name: '',
    bio: '',
    avatar: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const result = isLogin 
      ? await login(formData.username, formData.password)
      : await register(formData);

    if (!result.success) {
      setError(result.error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#001935] flex items-center justify-center px-4">
      <div className="bg-white rounded-lg p-8 max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-[#001935] mb-2">ambrosia</h1>
          <p className="text-gray-600">
            {isLogin ? 'Welcome back to your dashboard' : 'Join the conversation'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              placeholder="Username"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#001935]"
              required
            />
          </div>

          <div>
            <input
              type="password"
              placeholder="Password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#001935]"
              required
            />
          </div>

          {!isLogin && (
            <>
              <div>
                <input
                  type="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#001935]"
                  required
                />
              </div>
              <div>
                <input
                  type="text"
                  placeholder="Display Name"
                  value={formData.display_name}
                  onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#001935]"
                  required
                />
              </div>
              <div>
                <textarea
                  placeholder="Bio (optional)"
                  value={formData.bio}
                  onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-[#001935]"
                  rows="2"
                />
              </div>
              <div>
                <input
                  type="url"
                  placeholder="Avatar URL (optional)"
                  value={formData.avatar}
                  onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                  className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#001935]"
                />
              </div>
            </>
          )}

          {error && (
            <div className="text-red-500 text-sm text-center">{error}</div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#00cf35] hover:bg-[#00b82f] text-white p-3 rounded font-medium disabled:opacity-50"
          >
            {loading ? 'Please wait...' : (isLogin ? 'Log In' : 'Sign Up')}
          </button>
        </form>

        <div className="text-center mt-6">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-[#001935] hover:underline"
          >
            {isLogin ? 'Need an account? Sign up' : 'Already have an account? Log in'}
          </button>
        </div>
      </div>
    </div>
  );
};

// Header Component
export const Header = ({ currentUser, onCreatePost }) => {
  const { logout } = useAuth();

  return (
    <div className="bg-[#001935] border-b border-[#002a5c] px-4 py-3 flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <h1 className="text-white text-xl font-bold">ambrosia</h1>
        <div className="flex space-x-2">
          <button
            onClick={() => onCreatePost('text')}
            className="bg-[#00cf35] hover:bg-[#00b82f] text-white p-2 rounded text-sm font-medium"
            title="Text Post"
          >
            Aa
          </button>
          <button
            onClick={() => onCreatePost('photo')}
            className="bg-[#ff492f] hover:bg-[#e6412a] text-white p-2 rounded text-sm font-medium"
            title="Photo Post"
          >
            📷
          </button>
          <button
            onClick={() => onCreatePost('quote')}
            className="bg-[#ff8a00] hover:bg-[#e67a00] text-white p-2 rounded text-sm font-medium"
            title="Quote Post"
          >
            ""
          </button>
          <button
            onClick={() => onCreatePost('link')}
            className="bg-[#2e4dd2] hover:bg-[#2843bd] text-white p-2 rounded text-sm font-medium"
            title="Link Post"
          >
            🔗
          </button>
          <button
            onClick={() => onCreatePost('chat')}
            className="bg-[#b6006f] hover:bg-[#a00063] text-white p-2 rounded text-sm font-medium"
            title="Chat Post"
          >
            💬
          </button>
          <button
            onClick={() => onCreatePost('video')}
            className="bg-[#712991] hover:bg-[#632382] text-white p-2 rounded text-sm font-medium"
            title="Video Post"
          >
            🎥
          </button>
          <button
            onClick={() => onCreatePost('audio')}
            className="bg-[#ff5419] hover:bg-[#e64b16] text-white p-2 rounded text-sm font-medium"
            title="Audio Post"
          >
            🎵
          </button>
        </div>
      </div>
      <div className="flex items-center space-x-4">
        <input
          type="text"
          placeholder="Search Ambrosia"
          className="bg-[#002a5c] text-white placeholder-gray-400 px-3 py-1 rounded text-sm w-64"
        />
        <div className="flex items-center space-x-2">
          <img
            src={currentUser.avatar}
            alt={currentUser.username}
            className="w-8 h-8 rounded-full"
          />
          <span className="text-white text-sm">{currentUser.username}</span>
          <button
            onClick={logout}
            className="text-white text-sm hover:text-gray-300 ml-2"
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

// Sidebar Component
export const Sidebar = ({ currentUser }) => {
  return (
    <div className="w-80 bg-white border-r border-gray-200 h-screen overflow-y-auto">
      <div className="p-6">
        <div className="text-center mb-6">
          <img
            src={currentUser.avatar}
            alt={currentUser.username}
            className="w-16 h-16 rounded-full mx-auto mb-3"
          />
          <h2 className="text-lg font-semibold text-gray-800">{currentUser.display_name}</h2>
          <p className="text-gray-600 text-sm">@{currentUser.username}</p>
          <p className="text-gray-600 text-sm mt-1">{currentUser.bio}</p>
        </div>
        
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded">
            <h3 className="font-semibold text-gray-800 mb-2">Stats</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <div className="flex justify-between">
                <span>Posts:</span>
                <span>{currentUser.posts_count}</span>
              </div>
              <div className="flex justify-between">
                <span>Following:</span>
                <span>{currentUser.following_count}</span>
              </div>
              <div className="flex justify-between">
                <span>Followers:</span>
                <span>{currentUser.followers_count}</span>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded">
            <h3 className="font-semibold text-gray-800 mb-2">Random</h3>
            <button className="w-full bg-[#00cf35] hover:bg-[#00b82f] text-white py-2 px-4 rounded text-sm font-medium">
              Random Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Post Components
export const TextPost = ({ post, onLike, onReblog }) => {
  return (
    <div className="bg-white border border-gray-200 rounded mb-4">
      <div className="p-4">
        <div className="flex items-center space-x-2 mb-3">
          <img src={post.user_avatar} alt={post.username} className="w-8 h-8 rounded-full" />
          <span className="font-semibold text-gray-800">{post.username}</span>
        </div>
        <div className="text-gray-800 mb-3 leading-relaxed">
          {post.content}
        </div>
        <div className="flex flex-wrap gap-1 mb-3">
          {post.tags.map((tag) => (
            <span key={tag} className="text-blue-600 hover:text-blue-700 text-sm cursor-pointer">
              #{tag}
            </span>
          ))}
        </div>
        <PostActions 
          post={post} 
          onLike={() => onLike(post.id)} 
          onReblog={() => onReblog(post.id)} 
        />
      </div>
    </div>
  );
};

export const PhotoPost = ({ post, onLike, onReblog }) => {
  return (
    <div className="bg-white border border-gray-200 rounded mb-4">
      <div className="p-4 pb-0">
        <div className="flex items-center space-x-2 mb-3">
          <img src={post.user_avatar} alt={post.username} className="w-8 h-8 rounded-full" />
          <span className="font-semibold text-gray-800">{post.username}</span>
        </div>
      </div>
      <div className="px-0">
        <img src={post.image} alt={post.content} className="w-full h-auto" />
      </div>
      <div className="p-4">
        {post.content && (
          <div className="text-gray-800 mb-3">
            {post.content}
          </div>
        )}
        <div className="flex flex-wrap gap-1 mb-3">
          {post.tags.map((tag) => (
            <span key={tag} className="text-blue-600 hover:text-blue-700 text-sm cursor-pointer">
              #{tag}
            </span>
          ))}
        </div>
        <PostActions 
          post={post} 
          onLike={() => onLike(post.id)} 
          onReblog={() => onReblog(post.id)} 
        />
      </div>
    </div>
  );
};

export const QuotePost = ({ post, onLike, onReblog }) => {
  return (
    <div className="bg-white border border-gray-200 rounded mb-4">
      <div className="p-4">
        <div className="flex items-center space-x-2 mb-3">
          <img src={post.user_avatar} alt={post.username} className="w-8 h-8 rounded-full" />
          <span className="font-semibold text-gray-800">{post.username}</span>
        </div>
        <div className="border-l-4 border-gray-300 pl-4 mb-3">
          <blockquote className="text-lg text-gray-800 font-medium italic mb-2">
            "{post.quote}"
          </blockquote>
          {post.source && (
            <cite className="text-gray-600 text-sm">— {post.source}</cite>
          )}
        </div>
        <div className="flex flex-wrap gap-1 mb-3">
          {post.tags.map((tag) => (
            <span key={tag} className="text-blue-600 hover:text-blue-700 text-sm cursor-pointer">
              #{tag}
            </span>
          ))}
        </div>
        <PostActions 
          post={post} 
          onLike={() => onLike(post.id)} 
          onReblog={() => onReblog(post.id)} 
        />
      </div>
    </div>
  );
};

export const LinkPost = ({ post, onLike, onReblog }) => {
  return (
    <div className="bg-white border border-gray-200 rounded mb-4">
      <div className="p-4">
        <div className="flex items-center space-x-2 mb-3">
          <img src={post.user_avatar} alt={post.username} className="w-8 h-8 rounded-full" />
          <span className="font-semibold text-gray-800">{post.username}</span>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded p-3 mb-3">
          <a href={post.link} target="_blank" rel="noopener noreferrer" className="block">
            <h3 className="font-semibold text-blue-600 hover:text-blue-700 mb-1">
              {post.title}
            </h3>
            <p className="text-gray-700 text-sm">{post.description}</p>
            <p className="text-gray-500 text-xs mt-1">{post.link && new URL(post.link).hostname}</p>
          </a>
        </div>
        <div className="flex flex-wrap gap-1 mb-3">
          {post.tags.map((tag) => (
            <span key={tag} className="text-blue-600 hover:text-blue-700 text-sm cursor-pointer">
              #{tag}
            </span>
          ))}
        </div>
        <PostActions 
          post={post} 
          onLike={() => onLike(post.id)} 
          onReblog={() => onReblog(post.id)} 
        />
      </div>
    </div>
  );
};

export const PostActions = ({ post, onLike, onReblog }) => {
  return (
    <div className="flex items-center justify-between text-gray-500 text-sm">
      <div className="flex items-center space-x-4">
        <button 
          onClick={onReblog}
          className={`hover:text-blue-600 flex items-center space-x-1 ${post.is_reblogged ? 'text-blue-600' : ''}`}
        >
          <span>↻</span>
          <span>Reblog</span>
        </button>
        <button 
          onClick={onLike}
          className={`hover:text-red-600 flex items-center space-x-1 ${post.is_liked ? 'text-red-600' : ''}`}
        >
          <span>♥</span>
          <span>Like</span>
        </button>
      </div>
      <div className="flex items-center space-x-4">
        <span>{post.likes_count + post.reblogs_count} notes</span>
        <span>{post.timestamp}</span>
      </div>
    </div>
  );
};

// Create Post Modal
export const CreatePostModal = ({ type, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    content: '',
    tags: '',
    title: '',
    quote: '',
    source: '',
    link: '',
    description: '',
    image: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    const postData = {
      type,
      ...formData,
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
    };
    
    await onSubmit(postData);
    setLoading(false);
  };

  const renderFormFields = () => {
    switch (type) {
      case 'text':
        return (
          <textarea
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            placeholder="What's on your mind?"
            className="w-full h-32 p-3 border border-gray-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        );
      case 'photo':
        return (
          <div className="space-y-3">
            <input
              type="url"
              value={formData.image}
              onChange={(e) => setFormData({ ...formData, image: e.target.value })}
              placeholder="Image URL"
              className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="Caption (optional)"
              className="w-full h-20 p-3 border border-gray-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        );
      case 'quote':
        return (
          <div className="space-y-3">
            <textarea
              value={formData.quote}
              onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
              placeholder="Quote"
              className="w-full h-24 p-3 border border-gray-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="text"
              value={formData.source}
              onChange={(e) => setFormData({ ...formData, source: e.target.value })}
              placeholder="Source (optional)"
              className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        );
      case 'link':
        return (
          <div className="space-y-3">
            <input
              type="url"
              value={formData.link}
              onChange={(e) => setFormData({ ...formData, link: e.target.value })}
              placeholder="URL"
              className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Title"
              className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Description (optional)"
              className="w-full h-20 p-3 border border-gray-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        );
      default:
        return (
          <textarea
            value={formData.content}
            onChange={(e) => setFormData({ ...formData, content: e.target.value })}
            placeholder="What's on your mind?"
            className="w-full h-32 p-3 border border-gray-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        );
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold capitalize">{type} Post</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-xl"
            >
              ×
            </button>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            {renderFormFields()}
            
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="Tags (comma separated)"
              className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-[#00cf35] hover:bg-[#00b82f] text-white rounded font-medium disabled:opacity-50"
              >
                {loading ? 'Posting...' : 'Post'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Main Dashboard Component
export const Dashboard = () => {
  const { user, token } = useAuth();
  const [posts, setPosts] = useState([]);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [createPostType, setCreatePostType] = useState('text');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      fetchPosts();
    }
  }, [token]);

  const fetchPosts = async () => {
    try {
      const response = await axios.get(`${API}/posts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPosts(response.data);
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = (type) => {
    setCreatePostType(type);
    setShowCreatePost(true);
  };

  const handleSubmitPost = async (postData) => {
    try {
      const response = await axios.post(`${API}/posts`, postData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPosts([response.data, ...posts]);
      setShowCreatePost(false);
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Failed to create post. Please try again.');
    }
  };

  const handleLike = async (postId) => {
    try {
      await axios.post(`${API}/posts/${postId}/like`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchPosts(); // Refresh posts to get updated like status
    } catch (error) {
      console.error('Error liking post:', error);
    }
  };

  const handleReblog = async (postId) => {
    try {
      await axios.post(`${API}/posts/${postId}/reblog`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchPosts(); // Refresh posts to get updated reblog status
    } catch (error) {
      console.error('Error reblogging post:', error);
    }
  };

  const renderPost = (post) => {
    const props = { post, onLike: handleLike, onReblog: handleReblog };
    
    switch (post.type) {
      case 'text':
        return <TextPost key={post.id} {...props} />;
      case 'photo':
        return <PhotoPost key={post.id} {...props} />;
      case 'quote':
        return <QuotePost key={post.id} {...props} />;
      case 'link':
        return <LinkPost key={post.id} {...props} />;
      default:
        return <TextPost key={post.id} {...props} />;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#001935] flex items-center justify-center">
        <div className="text-white text-xl">Loading your dashboard...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#001935]">
      <Header currentUser={user} onCreatePost={handleCreatePost} />
      <div className="flex">
        <Sidebar currentUser={user} />
        <div className="flex-1 bg-gray-100 min-h-screen">
          <div className="max-w-2xl mx-auto p-6">
            {showCreatePost && (
              <CreatePostModal
                type={createPostType}
                onClose={() => setShowCreatePost(false)}
                onSubmit={handleSubmitPost}
              />
            )}
            <div className="space-y-0">
              {posts.length === 0 ? (
                <div className="bg-white border border-gray-200 rounded p-8 text-center text-gray-500">
                  <p className="text-xl mb-2">Welcome to Ambrosia!</p>
                  <p>Start by creating your first post or following some users.</p>
                </div>
              ) : (
                posts.map(renderPost)
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Main App Component
export const App = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#001935] flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return user ? <Dashboard /> : <AuthForm />;
};