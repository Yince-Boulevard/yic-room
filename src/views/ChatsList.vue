<template>
  <div class="chats-list-container" style="height: 100%; display: flex; flex-direction: column;">
    <!-- 搜索和筛选栏 -->
    <div class="chats-header">
      <div class="search-bar">
        <input 
          type="text" 
          v-model="searchQuery" 
          class="input" 
          placeholder="搜索聊天..."
        />
        <svg class="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none">
          <path d="M11 19C15.4183 19 19 15.4183 19 11C19 6.58172 15.4183 3 11 3C6.58172 3 3 6.58172 3 11C3 15.4183 6.58172 19 11 19Z" 
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M21 21L16.65 16.65" 
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      
      <div class="chat-filters">
        <button 
          class="btn btn-secondary filter-btn" 
          :class="{ active: activeFilter === 'all' }"
          @click="activeFilter = 'all'"
        >
          全部
        </button>
        <button 
          class="btn btn-secondary filter-btn" 
          :class="{ active: activeFilter === 'single' }"
          @click="activeFilter = 'single'"
        >
          私聊
        </button>
        <button 
          class="btn btn-secondary filter-btn" 
          :class="{ active: activeFilter === 'group' || activeFilter === 'channel_public' }"
          @click="activeFilter = 'channels'"
        >
          群组/频道
        </button>
      </div>
    </div>
    
    <!-- 聊天列表 -->
    <div class="chats-list">
      <div v-if="loading" class="loading-container">
        <div class="loading"></div>
        <span>加载中...</span>
      </div>
      
      <div v-else-if="filteredChats.length === 0" class="empty-state">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none">
          <path d="M21 15A2 2 0 0 1 19 17H5A2 2 0 0 1 3 15V5A2 2 0 0 1 5 3H19A2 2 0 0 1 21 5V15M21 17V19A2 2 0 0 1 19 21H5A2 2 0 0 1 3 19V17M7 7H17M7 11H17M7 15H13" 
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <h3>暂无聊天</h3>
        <p>点击左侧的 "创建聊天" 按钮开始聊天吧</p>
      </div>
      
      <ChatListItem 
        v-else
        v-for="chat in filteredChats" 
        :key="chat.id"
        :chat="chat"
        :is-active="chat.id === activeChatId"
        :last-message="getLastMessage(chat.id)"
        :last-message-time="getLastMessageTime(chat.id)"
        :unread-count="getUnreadCount(chat.id)"
        :last-message-sender="getLastMessageSender(chat.id)"
        :is-mine-last-message="isMineLastMessage(chat.id)"
        :is-online="isChatOnline(chat)"
        @click="openChat(chat)"
      />
    </div>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import ChatListItem from '../components/ChatListItem.vue'

export default {
  name: 'ChatsList',
  components: {
    ChatListItem
  },
  emits: ['chat-selected'],
  data() {
    return {
      searchQuery: '',
      activeFilter: 'all'
    }
  },
  computed: {
    ...mapGetters('chats', ['allChats', 'isLoading']),
    ...mapGetters('messages', ['getMessagesByChatId']),
    ...mapGetters('users', ['allUsers']),
    loading() {
      return this.isLoading
    },
    activeChatId() {
      const route = this.$route
      return route.name === 'ChatDetail' ? parseInt(route.params.id) : null
    },
    filteredChats() {
      let chats = [...this.allChats]
      
      // 应用搜索过滤
      if (this.searchQuery) {
        const query = this.searchQuery.toLowerCase()
        chats = chats.filter(chat => 
          chat.name?.toLowerCase().includes(query) ||
          this.getChatMembersNames(chat.id).some(name => name.toLowerCase().includes(query))
        )
      }
      
      // 应用类型过滤
      if (this.activeFilter === 'single') {
        chats = chats.filter(chat => chat.type === 'single')
      } else if (this.activeFilter === 'channels') {
        chats = chats.filter(chat => 
          chat.type === 'group' || 
          chat.type === 'channel_public' ||
          chat.type === 'channel_private'
        )
      }
      
      // 按最后消息时间排序（最新的在前）
      return chats.sort((a, b) => {
        const timeA = this.getLastMessageTime(a.id)
        const timeB = this.getLastMessageTime(b.id)
        if (!timeA) return 1
        if (!timeB) return -1
        return new Date(timeB) - new Date(timeA)
      })
    }
  },
  methods: {
    ...mapActions('chats', ['fetchChats']),
    ...mapActions('messages', ['fetchMessages']),
    ...mapActions('users', ['fetchUsers']),
    
    async openChat(chat) {
      // 触发事件通知父组件
      this.$emit('chat-selected', chat)
    },
    
    getLastMessage(chatId) {
      const messages = this.getMessagesByChatId(chatId)
      if (messages && messages.length > 0) {
        const lastMsg = messages[messages.length - 1]
        return lastMsg.content || '[无内容]'
      }
      return ''
    },
    
    getLastMessageTime(chatId) {
      const messages = this.getMessagesByChatId(chatId)
      if (messages && messages.length > 0) {
        return messages[messages.length - 1].created_at
      }
      return ''
    },
    
    getLastMessageSender(chatId) {
      const messages = this.getMessagesByChatId(chatId)
      if (messages && messages.length > 0) {
        const lastMsg = messages[messages.length - 1]
        const user = this.allUsers.find(u => u.id === lastMsg.sender_id)
        return user ? user.fullname : ''
      }
      return ''
    },
    
    isMineLastMessage(chatId) {
      const messages = this.getMessagesByChatId(chatId)
      if (messages && messages.length > 0) {
        const lastMsg = messages[messages.length - 1]
        // 假设当前用户 ID 是 1
        return lastMsg.sender_id === 1
      }
      return false
    },
    
    getUnreadCount(chatId) {
      // 这里简化处理，实际应该从后端获取未读数
      return 0
    },
    
    getChatMembersNames(chatId) {
      const chat = this.allChats.find(c => c.id === chatId)
      if (!chat || !chat.members) return []
      
      return chat.members.map(memberId => {
        const user = this.allUsers.find(u => u.id === memberId)
        return user ? user.fullname : `用户${memberId}`
      })
    },
    
    isChatOnline(chat) {
      // 简化处理：单聊时检查对方是否在线
      if (chat.type === 'single') {
        // 假设除了自己之外的另一个成员就是对方
        const otherMemberId = chat.members.find(id => id !== 1) // 假设当前用户 ID 是 1
        // 这里模拟在线状态
        return otherMemberId && [2, 3].includes(otherMemberId) // 假设用户 2 和 3 在线
      }
      return false
    }
  },
  
  async mounted() {
    // 加载聊天列表和相关数据
    await Promise.all([
      this.fetchChats(),
      this.fetchUsers()
    ])
    
    // 预加载一些消息
    if (this.allChats.length > 0) {
      const firstFewChats = this.allChats.slice(0, 5)
      for (const chat of firstFewChats) {
        await this.fetchMessages({ 
          chatId: chat.id, 
          query: { limit: 20 }
        })
      }
    }
  }
}
</script>

<style scoped>
.chats-list-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: var(--bg-secondary);
  border-right: 1px solid var(--border-color);
  width: 350px;
  max-width: 100%;
}

/* 头部搜索和筛选 */
.chats-header {
  padding: var(--spacing-md);
  border-bottom: 1px solid var(--border-color);
  background-color: var(--bg-tertiary);
}

.search-bar {
  position: relative;
  margin-bottom: var(--spacing-md);
}

.search-icon {
  position: absolute;
  right: var(--spacing-md);
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}

.chat-filters {
  display: flex;
  gap: var(--spacing-xs);
}

.filter-btn {
  flex: 1;
  padding: var(--spacing-xs) var(--spacing-sm);
  font-size: var(--font-size-xs);
}

.filter-btn.active {
  background-color: var(--primary-color);
  color: var(--bg-primary);
  box-shadow: var(--glow-primary);
}

/* 聊天列表 */
.chats-list {
  flex: 1;
  overflow-y: auto;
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

/* 响应式设计 */
@media (max-width: 768px) {
  .chats-list-container {
    width: 100%;
  }
  
  .chat-filters {
    overflow-x: auto;
    padding-bottom: var(--spacing-xs);
  }
  
  .filter-btn {
    flex-shrink: 0;
  }
}
</style>