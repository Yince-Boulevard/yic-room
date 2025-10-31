<template>
  <div class="users-container">
    <!-- 页面标题和搜索 -->
    <div class="page-header">
      <h1 class="page-title">用户管理</h1>
      <div class="search-bar">
        <input 
          type="text" 
          v-model="searchQuery" 
          class="input" 
          placeholder="搜索用户..."
        />
        <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z" 
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M21 21L16.65 16.65" 
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
    </div>
    
    <!-- 操作按钮 -->
    <div class="action-buttons">
      <button class="btn btn-primary" @click="showCreateUser = true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style="margin-right: 8px;">
          <path d="M12 5V19M5 12H19" 
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        创建用户
      </button>
    </div>
    
    <!-- 用户列表 -->
    <div class="users-list-container">
      <div v-if="loading" class="loading-container">
        <div class="loading"></div>
        <span>加载中...</span>
      </div>
      
      <div v-else-if="filteredUsers.length === 0" class="empty-state">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
          <path d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21" 
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M9 7H7C5.89543 7 5 6.10457 5 5C5 3.89543 5.89543 3 7 3H9" 
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M23 21V19C23 17.9391 22.5786 16.9217 21.8284 16.1716C21.0783 15.4214 20.0609 15 19 15H17M23 11V11.01M16 3.13C16.9941 3.54408 17.8768 4.22356 18.49 5.07M18.49 5.07C19.1032 5.91644 19.45 6.93316 19.4 8.01V14C19.4 15.1046 18.5046 16 17.4 16H17M18.49 5.07V4.97M18.49 5.07H18.59" 
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <h3>暂无用户</h3>
        <p v-if="searchQuery">没有找到匹配的用户</p>
        <p v-else>点击 "创建用户" 按钮添加用户</p>
      </div>
      
      <table v-else class="users-table">
        <thead>
          <tr>
            <th>头像</th>
            <th>姓名</th>
            <th>邮箱</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in filteredUsers" :key="user.id" class="user-row">
            <td>
              <UserAvatar :user="user" size="small" />
            </td>
            <td>{{ user.fullname }}</td>
            <td>{{ user.email }}</td>
            <td>
              <span class="status-badge" :class="getUserStatusClass(user)">
                {{ getUserStatus(user) }}
              </span>
            </td>
            <td>
              <div class="user-actions">
                <button class="btn-icon" @click="viewUser(user)" title="查看详情">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M12 8V12L15 15" 
                          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <circle cx="12" cy="12" r="9" 
                          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </button>
                <button class="btn-icon" @click="editUser(user)" title="编辑用户">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M11 4H4C3.46957 4 2.96086 4.21071 2.58579 4.58579C2.21071 4.96086 2 5.46957 2 6V19C2 19.5304 2.21071 20.0391 2.58579 20.4142C2.96086 20.7893 3.46957 21 4 21H17C17.5304 21 18.0391 20.7893 18.4142 20.4142C18.7893 20.0391 19 19.5304 19 19V12M16 3L21 8M21 8H8M21 8V13" 
                          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </button>
                <button class="btn-icon" @click="deleteUser(user.id)" title="删除用户">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M3 6H5H21" 
                          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6" 
                          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </button>
                <button class="btn-icon" @click="startChat(user.id)" title="开始聊天">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" 
                          stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <!-- 分页 -->
    <div v-if="!loading && filteredUsers.length > 0" class="pagination">
      <button 
        class="btn btn-secondary" 
        :disabled="currentPage === 1"
        @click="currentPage--"
      >
        上一页
      </button>
      <span class="page-info">
        第 {{ currentPage }} 页，共 {{ totalPages }} 页
      </span>
      <button 
        class="btn btn-secondary" 
        :disabled="currentPage === totalPages"
        @click="currentPage++"
      >
        下一页
      </button>
    </div>
    
    <!-- 用户详情弹窗 -->
    <div class="modal" :class="{ visible: showUserDetail }">
      <div class="modal-content">
        <div class="modal-header">
          <h2>用户详情</h2>
          <button class="close-btn" @click="showUserDetail = false">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6L18 18" 
                    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
        <div class="modal-body" v-if="selectedUser">
          <div class="user-detail">
            <div class="detail-avatar">
              <UserAvatar :user="selectedUser" size="large" />
            </div>
            <div class="detail-info">
              <div class="info-row">
                <span class="label">姓名：</span>
                <span class="value">{{ selectedUser.fullname }}</span>
              </div>
              <div class="info-row">
                <span class="label">邮箱：</span>
                <span class="value">{{ selectedUser.email }}</span>
              </div>
                <div class="info-row">
                <span class="label">ID：</span>
                <span class="value">{{ selectedUser.id }}</span>
              </div>
              <div class="info-row">
                <span class="label">状态：</span>
                <span class="status-badge" :class="getUserStatusClass(selectedUser)">
                  {{ getUserStatus(selectedUser) }}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showUserDetail = false">
            关闭
          </button>
          <button class="btn btn-primary" @click="startChat(selectedUser.id)">
            开始聊天
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import UserAvatar from '../components/UserAvatar.vue'

export default {
  name: 'Users',
  components: {
    UserAvatar
  },
  data() {
    return {
      searchQuery: '',
      currentPage: 1,
      pageSize: 10,
      showCreateUser: false,
      showUserDetail: false,
      selectedUser: null,
      loading: false
    }
  },
  computed: {
    ...mapGetters('users', ['allUsers', 'isLoading']),
    
    filteredUsers() {
      if (!this.allUsers || this.allUsers.length === 0) return []
      
      let users = [...this.allUsers]
      
      // 应用搜索过滤
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase()
        users = users.filter(user => 
          user.fullname?.toLowerCase().includes(query) ||
          user.email?.toLowerCase().includes(query) ||
          // 可能没有domain字段，所以不做domain过滤
          user.id.toString().includes(query)
        )
      }
      
      // 分页处理
      const startIndex = (this.currentPage - 1) * this.pageSize
      const endIndex = startIndex + this.pageSize
      
      return users.slice(startIndex, endIndex)
    },
    
    totalPages() {
      if (!this.allUsers || this.allUsers.length === 0) return 0
      
      // 先计算过滤后的用户数
      let filteredCount = this.allUsers.length
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase()
        filteredCount = this.allUsers.filter(user => 
          user.fullname?.toLowerCase().includes(query) ||
          user.email?.toLowerCase().includes(query) ||
          // 可能没有domain字段，所以不做domain过滤
          user.id.toString().includes(query)
        ).length
      }
      
      return Math.ceil(filteredCount / this.pageSize)
    }
  },
  methods: {
    ...mapActions('users', ['fetchUsers', 'deleteUser']),
    ...mapActions('chats', ['createChat']),
    
    async fetchUserData() {
      this.loading = true
      try {
        await this.fetchUsers()
      } catch (error) {
        console.error('Failed to fetch users:', error)
      } finally {
        this.loading = false
      }
    },
    
    viewUser(user) {
      this.selectedUser = user
      this.showUserDetail = true
    },
    
    editUser(user) {
      console.log('Edit user:', user)
      // 这里可以打开编辑用户的弹窗
    },
    
    async handleDeleteUser(userId) {
      if (confirm('确定要删除这个用户吗？')) {
        try {
          await this.deleteUser(userId)
          // 删除成功后刷新列表
          await this.fetchUsers()
        } catch (error) {
          console.error('Failed to delete user:', error)
          alert('删除用户失败')
        }
      }
    },
    
    deleteUser(userId) {
      this.handleDeleteUser(userId)
    },
    
    async startChat(userId) {
      try {
        // 检查是否已经存在与该用户的聊天
        const existingChat = this.$store.state.chats.allChats.find(chat => 
          chat.type === 'single' && chat.members.includes(userId) && chat.members.includes(1) // 假设当前用户ID是1
        )
        
        if (existingChat) {
          // 如果已经存在聊天，直接跳转到聊天详情
          this.$router.push(`/chats/${existingChat.id}`)
        } else {
          // 创建新的单聊
          const newChat = await this.createChat({
            type: 'single',
            members: [1, userId], // 假设当前用户ID是1
            name: '' // 单聊名称会自动生成
          })
          
          // 跳转到新创建的聊天
          this.$router.push(`/chats/${newChat.id}`)
        }
        
        // 关闭弹窗
        this.showUserDetail = false
      } catch (error) {
        console.error('Failed to start chat:', error)
        alert('创建聊天失败')
      }
    },
    
    formatDate(dateString) {
      // 后端数据可能没有日期字段，返回空字符串或默认值
      if (!dateString) return ''
      try {
        const date = new Date(dateString)
        if (isNaN(date.getTime())) return ''
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
      } catch (error) {
        return ''
      }
    },
    
    formatDateTime(dateString) {
      // 后端数据可能没有日期字段，返回空字符串或默认值
      if (!dateString) return ''
      try {
        const date = new Date(dateString)
        if (isNaN(date.getTime())) return ''
        return `${this.formatDate(dateString)} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
      } catch (error) {
        return ''
      }
    },
    
    getUserStatus(user) {
      // 简化处理：基于用户ID模拟在线状态
      if ([2, 3].includes(user.id)) {
        return '在线'
      }
      return '离线'
    },
    
    getUserStatusClass(user) {
      const status = this.getUserStatus(user)
      switch (status) {
        case '在线':
          return 'online'
        default:
          return 'offline'
      }
    }
  },
  
  watch: {
    totalPages(newTotal) {
      // 如果当前页超过总页数，重置到最后一页
      if (this.currentPage > newTotal && newTotal > 0) {
        this.currentPage = newTotal
      }
    }
  },
  
  mounted() {
    this.fetchUserData()
  }
}
</script>

<style scoped>
.users-container {
  padding: var(--spacing-lg);
  background-color: var(--bg-primary);
  height: 100%;
  display: flex;
  flex-direction: column;
}

/* 页面标题和搜索 */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--spacing-lg);
}

.page-title {
  font-size: var(--font-size-xl);
  font-weight: 700;
  color: var(--text-primary);
  margin: 0;
}

.search-bar {
  position: relative;
  width: 300px;
}

.search-icon {
  position: absolute;
  right: var(--spacing-md);
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

/* 操作按钮 */
.action-buttons {
  margin-bottom: var(--spacing-lg);
}

/* 用户列表容器 */
.users-list-container {
  flex: 1;
  background-color: var(--bg-secondary);
  border-radius: var(--border-radius-lg);
  border: 1px solid var(--border-color);
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

/* 加载状态 */
.loading-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: var(--text-secondary);
  gap: var(--spacing-sm);
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-muted);
  text-align: center;
  padding: var(--spacing-xl);
}

.empty-state svg {
  margin-bottom: var(--spacing-md);
  color: var(--text-muted);
  opacity: 0.5;
}

.empty-state h3 {
  margin-bottom: var(--spacing-sm);
  color: var(--text-secondary);
  font-size: var(--font-size-md);
}

.empty-state p {
  font-size: var(--font-size-sm);
  line-height: 1.4;
}

/* 用户表格 */
.users-table {
  width: 100%;
  border-collapse: collapse;
}

.users-table thead {
  background-color: var(--bg-tertiary);
  border-bottom: 1px solid var(--border-color);
}

.users-table th {
  padding: var(--spacing-md);
  text-align: left;
  font-weight: 600;
  color: var(--text-secondary);
  font-size: var(--font-size-xs);
  text-transform: uppercase;
}

.user-row {
  border-bottom: 1px solid var(--border-color);
  transition: background-color 0.2s ease;
}

.user-row:hover {
  background-color: var(--bg-tertiary);
}

.users-table td {
  padding: var(--spacing-md);
  font-size: var(--font-size-sm);
}

/* 状态标签 */
.status-badge {
  padding: 4px 8px;
  border-radius: var(--border-radius-sm);
  font-size: var(--font-size-xs);
  font-weight: 500;
}

.status-badge.online {
  background-color: var(--success-color-light);
  color: var(--success-color);
  border: 1px solid var(--success-color-border);
}

.status-badge.active {
  background-color: var(--warning-color-light);
  color: var(--warning-color);
  border: 1px solid var(--warning-color-border);
}

.status-badge.offline {
  background-color: var(--bg-tertiary);
  color: var(--text-secondary);
  border: 1px solid var(--border-color);
}

/* 用户操作按钮组 */
.user-actions {
  display: flex;
  gap: var(--spacing-xs);
}

.btn-icon {
  width: 28px;
  height: 28px;
  border-radius: var(--border-radius-md);
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-icon:hover {
  background-color: var(--bg-primary);
  color: var(--text-primary);
}

.btn-icon:hover svg[title="删除用户"] {
  color: var(--error-color);
}

/* 分页 */
.pagination {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--spacing-md);
  margin-top: var(--spacing-lg);
  padding: var(--spacing-md) 0;
}

.page-info {
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
}

/* 弹窗 */
.modal {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.3s ease, visibility 0.3s ease;
}

.modal.visible {
  opacity: 1;
  visibility: visible;
}

.modal-content {
  background-color: var(--bg-secondary);
  border-radius: var(--border-radius-lg);
  border: 1px solid var(--border-color);
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-lg);
  border-bottom: 1px solid var(--border-color);
}

.modal-header h2 {
  font-size: var(--font-size-lg);
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.close-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
}

.close-btn:hover {
  background-color: var(--bg-tertiary);
  color: var(--text-primary);
}

.modal-body {
  padding: var(--spacing-lg);
}

.user-detail {
  display: flex;
  gap: var(--spacing-lg);
}

.detail-avatar {
  flex-shrink: 0;
}

.detail-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
}

.info-row {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.info-row .label {
  font-weight: 600;
  color: var(--text-secondary);
  width: 100px;
  flex-shrink: 0;
}

.info-row .value {
  color: var(--text-primary);
  word-break: break-all;
}

.modal-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--spacing-md);
  padding: var(--spacing-lg);
  border-top: 1px solid var(--border-color);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .users-container {
    padding: var(--spacing-md);
  }
  
  .page-header {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--spacing-md);
  }
  
  .search-bar {
    width: 100%;
  }
  
  .users-table {
    display: block;
    overflow-x: auto;
  }
  
  .user-detail {
    flex-direction: column;
    align-items: center;
    text-align: center;
  }
  
  .info-row {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--spacing-xs);
  }
  
  .info-row .label {
    width: auto;
  }
}
</style>