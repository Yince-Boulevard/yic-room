<template>
  <div 
    class="chat-list-item" 
    :class="{ 'is-active': isActive }"
    @click="handleClick"
  >
    <!-- 头像部分 -->
    <div class="chat-avatar">
      <UserAvatar 
        v-if="chat.type === 'single'" 
        :name="chatName"
        :size="40"
        :is-online="isOnline"
      />
      <!-- 群聊或频道显示图标 -->
      <div v-else class="chat-icon" :class="`chat-type-${chat.type}`">
        <svg v-if="chat.type === 'group'" width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M17 2H7C4.79 2 3 3.79 3 6V18C3 20.21 4.79 22 7 22H17C19.21 22 21 20.21 21 18V6C21 3.79 19.21 2 17 2ZM17 18H7V6H17V18ZM13 15H9V13H13V15ZM13 11H9V9H13V11Z" 
                fill="currentColor"/>
        </svg>
        <svg v-else-if="chat.type === 'channel_public'" width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M20 2H4C2.9 2 2.01 2.9 2.01 4L2 22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2ZM20 16H5.21L4 17.21V4H20V16ZM9 9H7V11H9V9ZM13 9H11V11H13V9ZM17 9H15V11H17V9Z" 
                fill="currentColor"/>
        </svg>
        <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none">
          <path d="M15 12C17.21 12 19 10.21 19 8C19 5.79 17.21 4 15 4C12.79 4 11 5.79 11 8C11 10.21 12.79 12 15 12ZM15 6C16.1 6 17 6.9 17 8C17 9.1 16.1 10 15 10C13.9 10 13 9.1 13 8C13 6.9 13.9 6 15 6ZM8.7 14.4L7.2 12.9C6.8 13.3 6.3 13.5 5.75 13.5C4.78 13.5 4 12.72 4 11.75C4 10.78 4.78 10 5.75 10C6.72 10 7.5 10.78 7.5 11.75C7.5 12.06 7.42 12.35 7.27 12.62L8.77 14.12C9.7 13.5 10.8 13 12 13C12.74 13 13.45 13.15 14.12 13.42L15.62 11.92C15.47 11.65 15.4 11.36 15.4 11.05C15.4 9.76 16.46 8.7 17.75 8.7C19.04 8.7 20.1 9.76 20.1 11.05C20.1 12.34 19.04 13.4 17.75 13.4C17.43 13.4 17.14 13.32 16.88 13.17L15.38 14.67C15.04 14.9 14.56 15 14 15C13.3 15 12.64 14.84 12 14.57L10.5 16.07C10.35 16.34 10.32 16.66 10.42 16.97L10.44 17C10.54 17.32 10.77 17.57 11.1 17.65H11.11C11.43 17.74 11.74 17.65 12 17.41L13.5 15.91C14.2 16.2 15.04 16.35 15.9 16.35C17.39 16.35 18.65 15.09 18.65 13.6C18.65 12.11 17.39 10.85 15.9 10.85C14.41 10.85 13.15 12.11 13.15 13.6C13.15 14.33 13.38 15.03 13.79 15.62L12.29 17.12C11.95 17.46 11.46 17.63 10.95 17.63C10.44 17.63 9.95 17.46 9.61 17.12L8.11 15.62C7.87 15.18 7.75 14.68 7.75 14.15C7.75 14.13 7.75 14.11 7.75 14.09C7.75 14.07 7.75 14.05 7.76 14.03C7.76 14.01 7.76 13.99 7.77 13.97C7.88 13.29 8.22 12.66 8.7 12.1C8.7 12.1 8.7 12.1 8.7 12.1C8.7 12.1 8.7 12.1 8.7 12.1C8.7 12.1 8.7 12.1 8.7 12.1C8.7 12.1 8.7 12.1 8.7 12.1C8.7 12.1 8.7 12.1 8.7 12.1C8.7 12.1 8.7 12.1 8.7 12.1C8.7 12.1 8.7 12.1 8.7 12.1C8.7 12.1 8.7 12.1 8.7 12.1C8.7 12.1 8.7 12.1 8.7 12.1C8.7 12.1 8.7 12.1 8.7 12.1C8.7 12.1 8.7 12.1 8.7 12.1C8.7 12.1 8.7 12.1 8.7 12.1C8.7 12.1 8.7 12.1 8.7 12.1V12.1C8.7 12.1 8.7 12.1 8.7 12.1C8.7 12.1 8.7 12.1 8.7 12.1C8.7 12.1 8.7 12.1 8.7 12.1L8.7 14.4Z" 
                fill="currentColor"/>
        </svg>
      </div>
      <!-- 未读消息数 -->
      <div v-if="unreadCount > 0" class="unread-count">{{ unreadCount > 99 ? '99+' : unreadCount }}</div>
    </div>
    
    <!-- 聊天信息 -->
    <div class="chat-info">
      <div class="chat-header">
        <h3 class="chat-name">{{ chatName }}</h3>
        <span class="chat-time">{{ formatTime(lastMessageTime) }}</span>
      </div>
      <div class="chat-preview">
        <span v-if="lastMessageSender && !isMineLastMessage" class="message-sender">{{ lastMessageSender }}: </span>
        <span class="message-preview">{{ lastMessage || '无消息' }}</span>
      </div>
    </div>
  </div>
</template>

<script>
import UserAvatar from './UserAvatar.vue'

export default {
  name: 'ChatListItem',
  components: {
    UserAvatar
  },
  props: {
    chat: {
      type: Object,
      required: true
    },
    isActive: {
      type: Boolean,
      default: false
    },
    lastMessage: {
      type: String,
      default: ''
    },
    lastMessageTime: {
      type: String,
      default: ''
    },
    unreadCount: {
      type: Number,
      default: 0
    },
    lastMessageSender: {
      type: String,
      default: ''
    },
    isMineLastMessage: {
      type: Boolean,
      default: false
    },
    isOnline: {
      type: Boolean,
      default: false
    }
  },
  computed: {
    chatName() {
      // 单聊显示对方名字，群聊和频道显示聊天名称
      return this.chat.name || '未命名聊天'
    }
  },
  methods: {
    handleClick() {
      this.$emit('click', this.chat)
    },
    formatTime(timestamp) {
      if (!timestamp) return ''
      
      const date = new Date(timestamp)
      const now = new Date()
      const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24))
      
      if (diffDays === 0) {
        // 今天显示时间
        return date.toLocaleTimeString('zh-CN', { 
          hour: '2-digit', 
          minute: '2-digit' 
        })
      } else if (diffDays === 1) {
        // 昨天
        return '昨天'
      } else if (diffDays < 7) {
        // 一周内显示星期
        const weekdays = ['日', '一', '二', '三', '四', '五', '六']
        return `周${weekdays[date.getDay()]}`
      } else {
        // 其他显示日期
        return date.toLocaleDateString('zh-CN', {
          month: '2-digit',
          day: '2-digit'
        })
      }
    }
  }
}
</script>

<style scoped>
.chat-list-item {
  display: flex;
  align-items: center;
  gap: var(--spacing-md);
  padding: var(--spacing-md);
  cursor: pointer;
  transition: all 0.2s ease;
  border-bottom: 1px solid var(--border-color);
  background-color: var(--bg-secondary);
}

.chat-list-item:hover {
  background-color: var(--bg-tertiary);
}

.chat-list-item.is-active {
  background-color: var(--bg-tertiary);
  border-left: 3px solid var(--primary-color);
}

.chat-avatar {
  position: relative;
  flex-shrink: 0;
}

.chat-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--bg-primary);
}

.chat-type-group {
  background-color: var(--secondary-color);
}

.chat-type-channel_public {
  background-color: var(--primary-color);
}

.chat-type-channel_private {
  background-color: var(--accent-color);
}

.unread-count {
  position: absolute;
  top: -5px;
  right: -5px;
  background-color: var(--accent-color);
  color: white;
  font-size: var(--font-size-xs);
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 10px;
  min-width: 20px;
  text-align: center;
  box-shadow: 0 0 10px rgba(255, 64, 129, 0.5);
}

.chat-info {
  flex: 1;
  overflow: hidden;
  min-width: 0;
}

.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.chat-name {
  font-size: var(--font-size-md);
  font-weight: 500;
  color: var(--text-primary);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.chat-time {
  font-size: var(--font-size-xs);
  color: var(--text-muted);
  margin-left: var(--spacing-sm);
}

.chat-preview {
  display: flex;
  align-items: center;
  gap: 4px;
}

.message-sender {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  font-weight: 500;
}

.message-preview {
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

.is-active .chat-name,
.is-active .message-preview {
  color: var(--text-primary);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .chat-list-item {
    padding: var(--spacing-sm);
  }
  
  .chat-avatar .user-avatar,
  .chat-icon {
    width: 36px;
    height: 36px;
  }
  
  .chat-name {
    font-size: var(--font-size-sm);
  }
}
</style>