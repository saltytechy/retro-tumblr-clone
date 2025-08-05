import React, { useState } from 'react';

// Mock data for posts
const mockPosts = [
  {
    id: 1,
    type: 'text',
    user: 'aestheticblogger2010',
    avatar: 'https://images.unsplash.com/photo-1653288698745-b598d0a3e603?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwyfHx2aW50YWdlJTIwYWVzdGhldGljfGVufDB8fHxibHVlfDE3NTQ0MzE2NzZ8MA&ixlib=rb-4.1.0&q=85',
    content: 'sometimes you just gotta put on your favorite song and pretend you\'re in a music video',
    tags: ['music', 'aesthetic', 'life'],
    timestamp: '2 hours ago',
    notes: 47
  },
  {
    id: 2,
    type: 'photo',
    user: 'vintagedreamer',
    avatar: 'https://images.unsplash.com/photo-1647559709245-52bce6a6fd8b?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHw0fHx2aW50YWdlJTIwYWVzdGhldGljfGVufDB8fHxibHVlfDE3NTQ0MzE2NzZ8MA&ixlib=rb-4.1.0&q=85',
    image: 'https://images.unsplash.com/photo-1572976554753-41bd93fa48b3?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwyfHx0dW1ibHIlMjBhZXN0aGV0aWN8ZW58MHx8fGJsdWV8MTc1NDQzMTY4MXww&ixlib=rb-4.1.0&q=85',
    caption: 'dreaming of summer days',
    tags: ['photography', 'aesthetic', 'summer'],
    timestamp: '4 hours ago',
    notes: 132
  },
  {
    id: 3,
    type: 'quote',
    user: 'philosophyoflife',
    avatar: 'https://images.unsplash.com/photo-1652631562084-745afebbc2a5?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwzfHx2aW50YWdlJTIwYWVzdGhldGljfGVufDB8fHxibHVlfDE3NTQ0MzE2NzZ8MA&ixlib=rb-4.1.0&q=85',
    quote: 'We are all in the gutter, but some of us are looking at the stars.',
    source: 'Oscar Wilde',
    tags: ['quotes', 'inspiration', 'literature'],
    timestamp: '6 hours ago',
    notes: 89
  },
  {
    id: 4,
    type: 'photo',
    user: 'indievibes2010',
    avatar: 'https://images.unsplash.com/photo-1706026124746-42a16d553058?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwxfHx2aW50YWdlJTIwYWVzdGhldGljfGVufDB8fHxibHVlfDE3NTQ0MzE2NzZ8MA&ixlib=rb-4.1.0&q=85',
    image: 'https://images.unsplash.com/photo-1572976554740-e808a6be5c96?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwzfHx0dW1ibHIlMjBhZXN0aGV0aWN8ZW58MHx8fGJsdWV8MTc1NDQzMTY4MXww&ixlib=rb-4.1.0&q=85',
    caption: 'vintage architecture always makes me feel nostalgic',
    tags: ['architecture', 'vintage', 'photography'],
    timestamp: '8 hours ago',
    notes: 76
  },
  {
    id: 5,
    type: 'text',
    user: 'midnight_thoughts',
    avatar: 'https://images.pexels.com/photos/7789851/pexels-photo-7789851.jpeg',
    content: 'do you ever just lie awake at 3am thinking about how weird existence is? like we\'re all just floating on a rock in space and somehow that\'s normal',
    tags: ['thoughts', 'existential', '3am'],
    timestamp: '12 hours ago',
    notes: 203
  },
  {
    id: 6,
    type: 'link',
    user: 'musiclover2010',
    avatar: 'https://images.pexels.com/photos/31094109/pexels-photo-31094109.jpeg',
    link: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    title: 'this song changed my life',
    description: 'discovered this hidden gem today and i can\'t stop listening',
    tags: ['music', 'indie', 'newmusic'],
    timestamp: '1 day ago',
    notes: 34
  },
  {
    id: 7,
    type: 'photo',
    user: 'dreamy_aesthetics',
    avatar: 'https://images.unsplash.com/photo-1566871141180-35a6a4d60173?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwxfHx0dW1ibHIlMjBhZXN0aGV0aWN8ZW58MHx8fGJsdWV8MTc1NDQzMTY4MXww&ixlib=rb-4.1.0&q=85',
    image: 'https://images.unsplash.com/photo-1575231902020-1d9566c52e2c?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHw0fHx0dW1ibHIlMjBhZXN0aGV0aWN8ZW58MHx8fGJsdWV8MTc1NDQzMTY4MXww&ixlib=rb-4.1.0&q=85',
    caption: 'paradise found',
    tags: ['nature', 'paradise', 'aesthetic'],
    timestamp: '1 day ago',
    notes: 156
  }
];

// Header Component
export const Header = ({ currentUser, onCreatePost }) => {
  return (
    <div className="bg-[#001935] border-b border-[#002a5c] px-4 py-3 flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <h1 className="text-white text-xl font-bold">tumblr</h1>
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
          placeholder="Search Tumblr"
          className="bg-[#002a5c] text-white placeholder-gray-400 px-3 py-1 rounded text-sm w-64"
        />
        <div className="flex items-center space-x-2">
          <img
            src={currentUser.avatar}
            alt={currentUser.username}
            className="w-8 h-8 rounded-full"
          />
          <span className="text-white text-sm">{currentUser.username}</span>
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
          <h2 className="text-lg font-semibold text-gray-800">{currentUser.username}</h2>
          <p className="text-gray-600 text-sm">{currentUser.description}</p>
        </div>
        
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded">
            <h3 className="font-semibold text-gray-800 mb-2">Stats</h3>
            <div className="text-sm text-gray-600 space-y-1">
              <div className="flex justify-between">
                <span>Posts:</span>
                <span>247</span>
              </div>
              <div className="flex justify-between">
                <span>Following:</span>
                <span>183</span>
              </div>
              <div className="flex justify-between">
                <span>Followers:</span>
                <span>92</span>
              </div>
            </div>
          </div>

          <div className="bg-gray-50 p-4 rounded">
            <h3 className="font-semibold text-gray-800 mb-2">Random</h3>
            <button className="w-full bg-[#00cf35] hover:bg-[#00b82f] text-white py-2 px-4 rounded text-sm font-medium">
              Random Post
            </button>
          </div>

          <div className="bg-gray-50 p-4 rounded">
            <h3 className="font-semibold text-gray-800 mb-2">Following</h3>
            <div className="space-y-2">
              {['aestheticblogger2010', 'vintagedreamer', 'philosophyoflife', 'indievibes2010'].map((user) => (
                <div key={user} className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-gray-300 rounded-full"></div>
                  <span className="text-sm text-gray-700">{user}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Post Components
export const TextPost = ({ post }) => {
  return (
    <div className="bg-white border border-gray-200 rounded mb-4">
      <div className="p-4">
        <div className="flex items-center space-x-2 mb-3">
          <img src={post.avatar} alt={post.user} className="w-8 h-8 rounded-full" />
          <span className="font-semibold text-gray-800">{post.user}</span>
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
        <PostActions post={post} />
      </div>
    </div>
  );
};

export const PhotoPost = ({ post }) => {
  return (
    <div className="bg-white border border-gray-200 rounded mb-4">
      <div className="p-4 pb-0">
        <div className="flex items-center space-x-2 mb-3">
          <img src={post.avatar} alt={post.user} className="w-8 h-8 rounded-full" />
          <span className="font-semibold text-gray-800">{post.user}</span>
        </div>
      </div>
      <div className="px-0">
        <img src={post.image} alt={post.caption} className="w-full h-auto" />
      </div>
      <div className="p-4">
        {post.caption && (
          <div className="text-gray-800 mb-3">
            {post.caption}
          </div>
        )}
        <div className="flex flex-wrap gap-1 mb-3">
          {post.tags.map((tag) => (
            <span key={tag} className="text-blue-600 hover:text-blue-700 text-sm cursor-pointer">
              #{tag}
            </span>
          ))}
        </div>
        <PostActions post={post} />
      </div>
    </div>
  );
};

export const QuotePost = ({ post }) => {
  return (
    <div className="bg-white border border-gray-200 rounded mb-4">
      <div className="p-4">
        <div className="flex items-center space-x-2 mb-3">
          <img src={post.avatar} alt={post.user} className="w-8 h-8 rounded-full" />
          <span className="font-semibold text-gray-800">{post.user}</span>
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
        <PostActions post={post} />
      </div>
    </div>
  );
};

export const LinkPost = ({ post }) => {
  return (
    <div className="bg-white border border-gray-200 rounded mb-4">
      <div className="p-4">
        <div className="flex items-center space-x-2 mb-3">
          <img src={post.avatar} alt={post.user} className="w-8 h-8 rounded-full" />
          <span className="font-semibold text-gray-800">{post.user}</span>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded p-3 mb-3">
          <a href={post.link} target="_blank" rel="noopener noreferrer" className="block">
            <h3 className="font-semibold text-blue-600 hover:text-blue-700 mb-1">
              {post.title}
            </h3>
            <p className="text-gray-700 text-sm">{post.description}</p>
            <p className="text-gray-500 text-xs mt-1">{new URL(post.link).hostname}</p>
          </a>
        </div>
        <div className="flex flex-wrap gap-1 mb-3">
          {post.tags.map((tag) => (
            <span key={tag} className="text-blue-600 hover:text-blue-700 text-sm cursor-pointer">
              #{tag}
            </span>
          ))}
        </div>
        <PostActions post={post} />
      </div>
    </div>
  );
};

export const PostActions = ({ post }) => {
  return (
    <div className="flex items-center justify-between text-gray-500 text-sm">
      <div className="flex items-center space-x-4">
        <button className="hover:text-blue-600 flex items-center space-x-1">
          <span>↻</span>
          <span>Reblog</span>
        </button>
        <button className="hover:text-red-600 flex items-center space-x-1">
          <span>♥</span>
          <span>Like</span>
        </button>
      </div>
      <div className="flex items-center space-x-4">
        <span>{post.notes} notes</span>
        <span>{post.timestamp}</span>
      </div>
    </div>
  );
};

// Main Dashboard Component
export const Dashboard = () => {
  const [currentUser] = useState({
    username: 'my-awesome-blog',
    avatar: 'https://images.unsplash.com/photo-1653288698745-b598d0a3e603?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDQ2NDF8MHwxfHNlYXJjaHwyfHx2aW50YWdlJTIwYWVzdGhldGljfGVufDB8fHxibHVlfDE3NTQ0MzE2NzZ8MA&ixlib=rb-4.1.0&q=85',
    description: 'just another dreamer in this chaotic world'
  });

  const [posts] = useState(mockPosts);
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [createPostType, setCreatePostType] = useState('text');

  const handleCreatePost = (type) => {
    setCreatePostType(type);
    setShowCreatePost(true);
  };

  const renderPost = (post) => {
    switch (post.type) {
      case 'text':
        return <TextPost key={post.id} post={post} />;
      case 'photo':
        return <PhotoPost key={post.id} post={post} />;
      case 'quote':
        return <QuotePost key={post.id} post={post} />;
      case 'link':
        return <LinkPost key={post.id} post={post} />;
      default:
        return <TextPost key={post.id} post={post} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#001935]">
      <Header currentUser={currentUser} onCreatePost={handleCreatePost} />
      <div className="flex">
        <Sidebar currentUser={currentUser} />
        <div className="flex-1 bg-gray-100 min-h-screen">
          <div className="max-w-2xl mx-auto p-6">
            {showCreatePost && (
              <CreatePostModal
                type={createPostType}
                onClose={() => setShowCreatePost(false)}
                onSubmit={(postData) => {
                  console.log('New post:', postData);
                  setShowCreatePost(false);
                }}
              />
            )}
            <div className="space-y-0">
              {posts.map(renderPost)}
            </div>
          </div>
        </div>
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
    description: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({
      type,
      ...formData,
      tags: formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag)
    });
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
      case 'quote':
        return (
          <div className="space-y-3">
            <textarea
              value={formData.quote}
              onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
              placeholder="Quote"
              className="w-full h-24 p-3 border border-gray-300 rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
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
            />
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Title"
              className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                className="px-6 py-2 bg-[#00cf35] hover:bg-[#00b82f] text-white rounded font-medium"
              >
                Post
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};