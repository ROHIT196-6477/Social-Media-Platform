// mock-api.js
window.mockAPI = {
  credentials: {
    username: 'demo',
    password: 'demo123'
  },
  user: {
    _id: 'user1',
    id: 'user1',
    username: 'Demo User',
    email: 'demo@example.com',
    friends: []
  },

  getPosts: async () => {
    return [
      {
        _id: '1',
        content: 'Welcome to LinkUp! First post! 🎉',
        author: { _id: 'user1', username: 'John Doe' },
        likes: [],
        comments: 0,
        createdAt: new Date().toISOString()
      }
    ];
  },
  
  createPost: async (content) => {
    return {
      _id: 'post' + Date.now(),
      content,
      author: { _id: 'user1', username: 'John Doe' },
      likes: [],
      comments: 0,
      createdAt: new Date().toISOString()
    };
  },

  getUser: async () => window.mockAPI.user,
  getComments: async () => [],
  getFriendRequests: async () => [],
  getNotifications: async () => [],
};

if (localStorage.getItem('token') !== 'mock-token') {
  localStorage.removeItem('token');
  localStorage.removeItem('userId');
  localStorage.removeItem('username');
}

// Keep frontend demo requests local, whether opened from disk or a web server.
if (typeof fetch === 'function') {
  const originalFetch = window.fetch;
  const mockResponse = (data, ok = true, status = ok ? 200 : 400) => ({
    ok,
    status,
    json: async () => data
  });

  window.fetch = async function(url, options = {}) {
    if (!String(url).includes('/api/')) {
      return originalFetch(url, options);
    }
    
    if (url.includes('/api/posts') && !url.includes('/like') && !url.includes('/comment')) {
      if (options.method === 'POST') {
        const body = JSON.parse(options.body || '{}');
        return mockResponse(await mockAPI.createPost(body.content));
      } else {
        return mockResponse(await mockAPI.getPosts());
      }
    }

    if (url.includes('/api/auth')) {
      if (url.includes('/register')) {
        const body = JSON.parse(options.body || '{}');
        mockAPI.user.username = body.username || mockAPI.user.username;
        mockAPI.user.email = body.email || mockAPI.user.email;
        return mockResponse({ message: 'User registered successfully' });
      }

      const body = JSON.parse(options.body || '{}');
      if (body.username !== mockAPI.credentials.username ||
          body.password !== mockAPI.credentials.password) {
        return mockResponse({ message: 'Use the demo username and password shown above.' }, false, 401);
      }

      return mockResponse({
        token: 'mock-token',
        user: mockAPI.user
      });
    }

    if (url.includes('/api/users/')) {
      return mockResponse(mockAPI.user);
    }

    if (url.includes('/api/comments') || url.includes('/api/posts/') && url.includes('/comment')) {
      return mockResponse([]);
    }

    if (url.includes('/api/users/friend-requests') || url.includes('/api/friend-requests')) {
      return mockResponse([]);
    }

    if (url.includes('/api/posts/') && (url.includes('/like') || url.includes('/unlike'))) {
      return mockResponse({ message: 'Updated' });
    }
    
    return mockResponse({ message: 'This demo API endpoint is not implemented.' }, false, 501);
  };
}