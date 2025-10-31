<template>
  <div class="main-layout">
    <!-- 侧边栏 -->
    <aside class="sidebar" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
      <div class="sidebar-header">
        <div class="app-logo" @click="toggleSidebar">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path
              d="M21 15A2 2 0 0 1 19 17H5A2 2 0 0 1 3 15V5A2 2 0 0 1 5 3H19A2 2 0 0 1 21 5V15M21 17V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V17M7 7H17M7 11H17M7 15H13"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span v-if="!sidebarCollapsed" class="app-name">Yic-Room</span>
        </div>
        <button class="btn btn-icon toggle-sidebar-btn" @click="toggleSidebar">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M3 12H21M3 12L7 8M3 12L7 16" stroke="currentColor" stroke-width="2" stroke-linecap="round"
              stroke-linejoin="round" />
          </svg>
        </button>
      </div>

      <nav class="sidebar-nav">
        <router-link to="/chats" class="nav-item" :class="{ active: currentRoute === 'Chats' }">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M21 15A2 2 0 0 1 19 17H5A2 2 0 0 1 3 15V5A2 2 0 0 1 5 3H19A2 2 0 0 1 21 5V15M21 17V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V17M7 7H17M7 11H17M7 15H13"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span v-if="!sidebarCollapsed">聊天</span>
        </router-link>

        <router-link to="/users" class="nav-item" :class="{ active: currentRoute === 'Users' }">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path
              d="M17 21V19C17 17.9391 16.5786 16.9217 15.8284 16.1716C15.0783 15.4214 14.0609 15 13 15H5C3.93913 15 2.92172 15.4214 2.17157 16.1716C1.42143 16.9217 1 17.9391 1 19V21"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            <path
              d="M9 11C11.2091 11 13 9.20914 13 7C13 4.79086 11.2091 3 9 3C6.79086 3 5 4.79086 5 7C5 9.20914 6.79086 11 9 11Z"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            <path
              d="M23 21V19C23 17.9391 22.5786 16.9217 21.8284 16.1716C21.0783 15.4214 20.0609 15 19 15C17.9391 15 16.9217 15.4214 16.1716 16.1716C15.4214 16.9217 15 17.9391 15 19V21"
              stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <span v-if="!sidebarCollapsed">用户</span>
        </router-link>
      </nav>

      <!-- 创建新聊天按钮 -->
      <button v-if="!sidebarCollapsed" class="btn btn-primary create-chat-btn" @click="showCreateChat = true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M12 5V19M5 12H19" stroke="currentColor" stroke-width="2" stroke-linecap="round"
            stroke-linejoin="round" />
        </svg>
        创建聊天
      </button>

      <div class="sidebar-footer">
        <div class="user-info">
          <UserAvatar :name="currentUserName" :size="36" />
          <div v-if="!sidebarCollapsed" class="user-details">
            <div class="user-name">{{ currentUserName }}</div>
            <div class="user-email">{{ currentUserEmail }}</div>
          </div>
        </div>
        <!-- 确保登出按钮在所有状态下都可见 -->
        <button class="btn btn-icon logout-btn" @click="handleLogout" title="登出">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M9 21H5C3.89543 21 3 20.1046 3 19V5C3 3.89543 3.89543 3 5 3H9" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M16 17L21 12L16 7" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M21 12H9" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    </aside>

    <!-- 主内容区 - 左右分栏布局 -->
    <main class="main-content">
      <!-- 左侧聊天列表 -->
      <div class="chats-sidebar">
        <ChatsList 
          @chat-selected="handleChatSelected"
          :active-chat-id="selectedChatId"
        />
      </div>
      
      <!-- 右侧聊天详情 -->
      <div class="chat-detail-wrapper" v-if="selectedChatId !== null">
        <ChatDetail 
          :key="'chat_' + selectedChatId" 
          :id="selectedChatId" 
        />
      </div>
      
      <!-- 默认欢迎界面 -->
      <div class="welcome-screen" v-else>
        <div class="welcome-content">
          <svg width="80" height="80" viewBox="0 0 24 24" fill="none">
            <path d="M21 15A2 2 0 0 1 19 17H5A2 2 0 0 1 3 15V5A2 2 0 0 1 5 3H19A2 2 0 0 1 21 5V15M21 17V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V17M7 7H17M7 11H17M7 15H13" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
          <h2>欢迎使用 Yic-Room</h2>
          <p>选择一个聊天或创建新的聊天开始对话</p>
        </div>
      </div>
    </main>

    <!-- 创建聊天弹窗 -->
    <div v-if="showCreateChat" class="modal-overlay" @click="showCreateChat = false">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h2>创建聊天</h2>
          <button class="btn btn-icon" @click="showCreateChat = false">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                stroke-linejoin="round" />
            </svg>
          </button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>聊天名称</label>
            <input v-model="newChatData.name" type="text" class="input" placeholder="输入聊天名称（群组或频道）" />
          </div>
          <div class="form-group">
            <label>添加成员</label>
            <div class="user-list">
              <div v-for="user in availableUsers" :key="user.id" class="user-item"
                :class="{ selected: newChatData.members.includes(user.id) }" @click="toggleUser(user.id)">
                <UserAvatar :name="user.fullname" :size="32" />
                <span>{{ user.fullname }}</span>
              </div>
            </div>
          </div>
          <div class="form-group">
            <label class="checkbox-label">
              <input v-model="newChatData.public" type="checkbox" />
              <span>公开频道</span>
            </label>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" @click="showCreateChat = false">取消</button>
          <button class="btn btn-primary" @click="createChat" :disabled="newChatData.members.length === 0">
            创建
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import UserAvatar from '../components/UserAvatar.vue'
import ChatsList from './ChatsList.vue'
import ChatDetail from './ChatDetail.vue'

export default {
  name: 'ChatLayout',
  components: {
    UserAvatar,
    ChatsList,
    ChatDetail
  },
  data() {
    return {
      selectedChatId: null,
      sidebarCollapsed: false,
      showCreateChat: false,
      newChatData: {
        name: '',
        members: [],
        public: false
      }
    }
  },
  computed: {
    currentRoute() {
      return this.$route.name
    },
    currentUserName() {
      // 这里使用模拟数据，实际应该从 auth store 获取
      return '我'
    },
    currentUserEmail() {
      // 这里使用模拟数据
      return 'me@example.com'
    },
    availableUsers() {
      // 从 users store 获取用户列表，排除当前用户
      const users = this.$store.getters['users/allUsers']
      return users.filter(user => user.id !== 1) // 假设当前用户 ID 是 1
    }
  },
  methods: {
    ...mapActions(['auth/logout', 'chats/createChat', 'users/fetchUsers']),
    toggleSidebar() {
      this.sidebarCollapsed = !this.sidebarCollapsed
    },
    async handleLogout() {
      await this['auth/logout']()
      this.$router.push('/login')
    },
    handleChatSelected(chat) {
      console.log('选择聊天:', chat.id);
      // 确保chat对象和id有效
      if (!chat || typeof chat.id === 'undefined') {
        console.error('无效的聊天对象:', chat);
        return;
      }
      
      // 直接设置selectedChatId
      this.selectedChatId = chat.id;
      
      // 更新URL但不触发路由跳转
      try {
        this.$router.push({
          path: `/chats/${chat.id}`,
          replace: true
        });
      } catch (error) {
        console.error('更新URL失败:', error);
        // 即使URL更新失败，也确保选中的聊天能显示
        this.selectedChatId = chat.id;
      }
    },
    toggleUser(userId) {
      const index = this.newChatData.members.indexOf(userId)
      if (index > -1) {
        this.newChatData.members.splice(index, 1)
      } else {
        this.newChatData.members.push(userId)
      }
    },
    async createChat() {
      try {
        // 确保包含当前用户
        if (!this.newChatData.members.includes(1)) { // 假设当前用户 ID 是 1
          this.newChatData.members.push(1)
        }

        // 创建聊天并获取返回的聊天对象
        const newChat = await this['chats/createChat'](this.newChatData)

        // 跳转到新创建的聊天页面
        this.$router.push(`/chats/${newChat.id}`)

        // 关闭弹窗并重置表单
        this.showCreateChat = false
        this.newChatData = {
          name: '',
          members: [],
          public: false
        }
      } catch (error) {
        console.error('创建聊天失败:', error)
        alert('创建聊天失败，请重试')
      }
    }
  },
  async mounted() {
    try {
      // 从URL参数中获取聊天ID（如果有）
      const chatIdParam = this.$route.params.id;
      console.log('mounted: URL中的聊天ID参数:', chatIdParam);
      
      if (chatIdParam) {
        const chatId = parseInt(chatIdParam);
        if (!isNaN(chatId)) {
          console.log('设置选中的聊天ID:', chatId);
          this.selectedChatId = chatId;
        } else {
          console.error('无效的聊天ID参数:', chatIdParam);
        }
      }
      
      // 加载用户列表
      console.log('加载用户列表...');
      await this['users/fetchUsers']();
      console.log('用户列表加载完成');
    } catch (error) {
      console.error('ChatLayout挂载错误:', error);
    }
  },
  
  watch: {
    // 监听路由变化，确保selectedChatId与URL一致
    '$route.params.id'(newId, oldId) {
      console.log('路由参数变化:', oldId, '->', newId);
      if (newId) {
        const chatId = parseInt(newId);
        if (!isNaN(chatId) && chatId !== this.selectedChatId) {
          console.log('由于路由变化，设置选中的聊天ID:', chatId);
          this.selectedChatId = chatId;
        }
      } else {
        // 如果URL中没有聊天ID，清空选中状态
        console.log('路由中没有聊天ID，清空选中状态');
        this.selectedChatId = null;
      }
    }
  }
}
</script>

<style scoped>
.main-layout {
  display: flex;
  height: 100vh;
  background-color: var(--bg-primary);
}

/* 侧边栏 */
.sidebar {
  width: 250px;
  background-color: var(--bg-secondary);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  transition: all 0.3s ease;
  overflow: hidden;
}

.sidebar.sidebar-collapsed {
  width: 60px;
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-md);
  border-bottom: 1px solid var(--border-color);
}

.app-logo {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  cursor: pointer;
  color: var(--primary-color);
  font-weight: 600;
  font-size: var(--font-size-md);
}

.toggle-sidebar-btn {
  color: var(--text-secondary);
}

.toggle-sidebar-btn:hover {
  color: var(--text-primary);
  background-color: var(--bg-tertiary);
}

.sidebar-nav {
  flex: 1;
  padding: var(--spacing-md) 0;
  overflow-y: auto;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  color: var(--text-secondary);
  text-decoration: none;
  transition: all 0.2s ease;
  border-left: 3px solid transparent;
}

.nav-item:hover {
  background-color: var(--bg-tertiary);
  color: var(--text-primary);
}

.nav-item.active {
  background-color: var(--bg-tertiary);
  color: var(--primary-color);
  border-left-color: var(--primary-color);
}

.create-chat-btn {
  margin: var(--spacing-md);
  justify-content: center;
}

.sidebar-footer {
  padding: var(--spacing-md);
  border-top: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 60px;
}

.user-info {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
}

.user-details {
  flex: 1;
  min-width: 0;
}

.user-name {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-email {
  font-size: var(--font-size-xs);
  color: var(--text-muted);
}

.logout-btn {
  color: var(--text-secondary);
  /* 确保在侧边栏折叠时按钮也能正常显示 */
  flex-shrink: 0;
  z-index: 10;
}

.logout-btn:hover {
  color: var(--accent-color);
  background-color: var(--bg-tertiary);
}

/* 确保侧边栏折叠时也能看到登出按钮 */
.sidebar.sidebar-collapsed .logout-btn {
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 主内容区 */
.main-content {
    flex: 1;
    display: flex;
    background-color: var(--bg-primary);
    min-height: 100vh;
  }
  
  .chats-sidebar {
    width: 320px;
    border-right: 1px solid var(--border-color);
    background-color: var(--bg-secondary);
    overflow-y: auto;
  }
  
  .chat-detail-wrapper {
    flex: 1;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }
  
  .welcome-screen {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--text-secondary);
  }
  
  .welcome-content {
    text-align: center;
  }
  
  .welcome-content h2 {
    margin: 20px 0 10px;
    font-size: 24px;
    color: var(--text-primary);
  }
  
  .welcome-content p {
    font-size: 16px;
  }

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* 弹窗样式 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-content {
  background-color: var(--bg-secondary);
  border-radius: var(--border-radius);
  width: 90%;
  max-width: 500px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3), 0 0 20px rgba(0, 229, 255, 0.1);
  border: 1px solid var(--border-color);
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-md);
  border-bottom: 1px solid var(--border-color);
}

.modal-header h2 {
  margin: 0;
  font-size: var(--font-size-lg);
  color: var(--text-primary);
}

.modal-body {
  padding: var(--spacing-md);
  overflow-y: auto;
  flex: 1;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  border-top: 1px solid var(--border-color);
}

/* 用户列表 */
.user-list {
  max-height: 200px;
  overflow-y: auto;
  background-color: var(--bg-tertiary);
  border-radius: var(--border-radius);
  padding: var(--spacing-sm);
}

.user-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-sm);
  border-radius: var(--border-radius);
  cursor: pointer;
  transition: all 0.2s ease;
}

.user-item:hover {
  background-color: var(--border-color);
}

.user-item.selected {
  background-color: rgba(0, 229, 255, 0.2);
  border: 1px solid var(--primary-color);
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  cursor: pointer;
  user-select: none;
}

.checkbox-label input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: var(--primary-color);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .sidebar {
    width: 200px;
  }

  .sidebar.sidebar-collapsed {
    width: 50px;
  }
}
</style>