import axios from 'axios'
import router from '../router'
import store from '../store'

// 创建axios实例 - 使用相对路径通过vite代理转发请求
const api = axios.create({
  baseURL: '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 请求拦截器
api.interceptors.request.use(
  config => {
    const token = localStorage.getItem('token')
    if (token) {
      // 后端需要从query参数中获取token，键名为access_token
      if (config.method !== 'post' && config.method !== 'put' && config.method !== 'delete') {
        config.params = {
          ...config.params,
          access_token: token
        }
      }
      // 同时保留Authorization头，确保兼容性
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// 响应拦截器
api.interceptors.response.use(
  response => {
    // 添加响应调试信息
    console.log('API响应:', response.config.url, '状态:', response.status)
    return response
  },
  error => {
    console.log('API错误详情:', error)
    
    if (error.response) {
      // 401 未授权，跳转到登录页
      if (error.response.status === 401) {
        store.dispatch('auth/logout')
        router.push('/login')
      }
      
      // 403 权限不足
      if (error.response.status === 403) {
        console.error('没有权限执行此操作')
      }
      
      // 404 资源不存在
      if (error.response.status === 404) {
        console.error('请求的资源不存在')
      }
      
      // 显示错误响应的详细信息
      console.error('响应错误:', error.response.status, error.response.data)
    } else if (error.request) {
      console.error('网络错误，请检查网络连接')
      console.error('请求详情:', error.request)
    } else {
      console.error('请求配置错误:', error.message)
    }
    
    return Promise.reject(error)
  }
)

// Mock 数据开关 - 设置为false以使用真实API
const USE_MOCK = false

// Mock 数据
const mockData = {
  // 认证相关
  login: {
    success: { token: 'mock-jwt-token' }
  },
  signup: {
    success: { token: 'mock-jwt-token-new-user' }
  },
  // 聊天相关 - 匹配后端返回的数据格式
  chats: [
    {
      id: 1,
      name: '温馨的世界',
      type: 'channel_public',
      members: [1, 2, 3],
      domain_id: 1,
      created_at: '2025-10-20T04:17:42.310443Z'
    },
    {
      id: 2,
      name: '温馨的世界',
      type: 'channel_public',
      members: [1, 2, 3],
      domain_id: 1,
      created_at: '2025-10-31T06:02:44.096131Z'
    }
  ],
  // 消息相关 - 匹配后端返回的数据格式
  messages: {
    1: [
      {
        "id": 4,
        "chat_id": 1,
        "sender_id": 3,
        "content": "I love this shiyawasen no family",
        "files": [],
        "created_at": "2025-10-20T04:19:10.139325Z"
      },
      {
        "id": 3,
        "chat_id": 1,
        "sender_id": 3,
        "content": "I love this shiyawasen no family",
        "files": [],
        "created_at": "2025-10-20T04:19:08.281603Z"
      },
      {
        "id": 2,
        "chat_id": 1,
        "sender_id": 3,
        "content": "I love this shiyawasen no family",
        "files": [],
        "created_at": "2025-10-20T04:19:05.933575Z"
      },
      {
        "id": 1,
        "chat_id": 1,
        "sender_id": 3,
        "content": "I love this shiyawasen no family",
        "files": [],
        "created_at": "2025-10-20T04:18:42.489123Z"
      }
    ]
  },
  // 用户相关 - 匹配后端返回的数据格式
  users: [
    {
      id: 1,
      fullname: '桐谷和人',
      email: 'kirito@love.com'
    },
    {
      id: 2,
      fullname: '结城明日奈',
      email: 'asuna@love.com'
    },
    {
      id: 3,
      fullname: '结衣',
      email: 'yui@love.com'
    }
  ]
}

// 导出增强版 API
const enhancedApi = {
  // 认证相关
  auth: {
    login: async (credentials) => {
      if (USE_MOCK) {
        return { data: mockData.login.success }
      }
      return api.post('/login', credentials)
    },
    signup: async (userData) => {
      if (USE_MOCK) {
        // 模拟数据保持一致的响应格式
        return { 
          data: { 
            token: 'eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJpYXQiOjE3NjE4OTQ4MjYsImV4cCI6MTc2MjQ5OTYyNiwibmJmIjoxNzYxODk0ODI2LCJpc3MiOiJjaGF0LXNlcnZlciIsImF1ZCI6ImNoYXQtd2ViIiwiaWQiOjUsImZ1bGxuYW1lIjoi54ix5Li95LidIiwiZW1haWwiOiJhbGljZUBsb3ZlLmNvbSIsImRvbWFpbl9pZCI6MSwiY3JlYXRlZF9hdCI6IjIwMjUtMTAtMzFUMDc6MTM6NDYuNDk0OTIxWiJ9.T54c8hqHBJ-eX1L_axV0f_YwwqqqPQSRfH2aCqLr9ZZr0sIKYGvkMN3NE_VG_U-KELTFImHPiKvYD0AtJmeuAQ' 
          },
          status: 201
        }
      }
      // 确保请求使用正确的content-type
      return api.post('/signup', userData, {
        headers: {
          'Content-Type': 'application/json'
        }
      })
    },
    logout: async () => {
      if (USE_MOCK) {
        return {}
      }
      return api.post('/logout')
    }
  },
  
  // 聊天相关
  chats: {
    getList: async () => {
      if (USE_MOCK) {
        return { data: mockData.chats }
      }
      return api.get('/chats')
    },
    getById: async (id) => {
      if (USE_MOCK) {
        const chat = mockData.chats.find(c => c.id === id)
        return chat ? { data: chat } : { status: 404 }
      }
      return api.get(`/chats/${id}`)
    },
    create: async (chatData) => {
      if (USE_MOCK) {
        // 创建与后端返回结构完全一致的聊天对象
        const newChat = {
          id: Date.now(),
          name: chatData.name,
          type: chatData.public ? 'channel_public' : 'group',
          members: chatData.members,
          domain_id: 1,
          created_at: new Date().toISOString()
        }
        mockData.chats.unshift(newChat)
        return { data: newChat }
      }
      return api.post('/chats', chatData)
    },
    update: async (id, chatData) => {
      if (USE_MOCK) {
        const index = mockData.chats.findIndex(c => c.id === id)
        if (index !== -1) {
          mockData.chats[index] = { ...mockData.chats[index], ...chatData }
          return { data: mockData.chats[index] }
        }
        return { status: 404 }
      }
      return api.patch(`/chats/${id}`, chatData)
    },
    delete: async (id) => {
      if (USE_MOCK) {
        mockData.chats = mockData.chats.filter(c => c.id !== id)
        return {}
      }
      return api.delete(`/chats/${id}`)
    }
  },
  
  // 消息相关
  messages: {
    getList: async (chatId, query) => {
      if (USE_MOCK) {
        const messages = mockData.messages[chatId] || []
        return { data: messages }
      }
      return api.get(`/chats/${chatId}/messages`, { params: query })
    },
    send: async (chatId, messageData) => {
      if (USE_MOCK) {
        // 按照后端返回的数据格式创建新消息
        const newMessage = {
          id: Date.now(),
          chat_id: chatId,
          sender_id: 1, // 假设当前用户 ID 是 1
          content: messageData.content || '',
          files: messageData.files || [],
          created_at: new Date().toISOString()
        }
        if (!mockData.messages[chatId]) {
          mockData.messages[chatId] = []
        }
        mockData.messages[chatId].push(newMessage)
        return { data: newMessage } // 后端返回单个消息对象，不是数组
      }
      // 后端需要的请求格式：{ content: '...', files: [] }
      const requestBody = {
        content: messageData.content || '',
        files: messageData.files || []
      }
      return api.post(`/chats/${chatId}`, requestBody)
    },
    upload: async (formData) => {
      if (USE_MOCK) {
        // 模拟文件上传成功，返回与后端格式一致的文件路径数组
        return { data: ['/files/1/1/c3e/575/7efa74ff8bae1e93a45adb8916001d159928f1ec048fe86014f7172dda.png'] }
      }
      // 注意：不要手动设置Content-Type为multipart/form-data，axios会自动设置并添加正确的boundary
      return api.post('/upload', formData)
    }
  },
  
  // 文件相关
  files: {
    getFile: async (filePath) => {
      if (USE_MOCK) {
        // 模拟文件获取
        return { data: { url: `https://example.com/files/${filePath}` } }
      }
      // 直接返回文件URL，让前端处理下载或预览
      return {
        data: {
          url: `/api/files/${filePath}`
        }
      }
    }
  },
  
  // 用户相关
  users: {
    getList: async () => {
      if (USE_MOCK) {
        return { data: mockData.users }
      }
      return api.get('/users')
    }
  }
}

export default enhancedApi