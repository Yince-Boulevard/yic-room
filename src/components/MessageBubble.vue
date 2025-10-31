<template>
  <div class="message-bubble" :class="{ 'is-mine': isMine }">
    <!-- 用户头像 -->
    <UserAvatar 
      v-if="!isMine" 
      :name="displayName"
      :size="32"
      class="message-avatar"
    />
    
    <!-- 消息内容 -->
    <div class="message-content">
      <!-- 发送者名称（仅他人消息显示） -->
      <div v-if="!isMine" class="message-sender">{{ displayName }}</div>
      
      <!-- 消息文本 -->
      <div class="message-text" v-html="formattedContent"></div>
      
      <!-- 附件文件 -->
      <div v-if="files && files.length > 0" class="message-files">
        <div 
          v-for="(file, index) in files" 
          :key="index" 
          class="file-attachment"
          @click="handleFileClick(file)"
        >
          <div class="file-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2Z" 
                    stroke="currentColor" stroke-width="2"/>
              <path d="M14 2V8H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M16 13H8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M16 17H8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="file-name">{{ getFileName(file) }}</div>
          <div class="file-download-icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M12 5V19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              <path d="M19 12L12 19L5 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </div>
        </div>
      </div>
      
      <!-- 时间戳 -->
      <div class="message-time">{{ formatTime(createdAt) }}</div>
    </div>
    
    <!-- 用户头像（仅我的消息） -->
    <UserAvatar 
      v-if="isMine" 
      :name="displayName"
      :size="32"
      class="message-avatar"
    />
  </div>
</template>

<script>
import UserAvatar from './UserAvatar.vue'
import enhancedApi from '../services/api'

export default {
  name: 'MessageBubble',
  components: {
    UserAvatar
  },
  props: {
    message: {
      type: Object,
      required: true
    },
    senderName: {
      type: String,
      default: 'Unknown User'
    },
    isMine: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      displayName: this.senderName
    }
  },
  async mounted() {
    // 尝试通过API获取用户信息
    if (!this.isMine && this.message.sender_id) {
      try {
        const response = await enhancedApi.users.getList()
        const users = response.data || []
        const sender = users.find(user => user.id === this.message.sender_id)
        
        if (sender && sender.fullname) {
          this.displayName = sender.fullname
          console.log(`为消息ID ${this.message.id} 找到发送者: ${sender.fullname}`)
        } else {
          this.displayName = `用户${this.message.sender_id}`
          console.log(`未找到用户信息，使用默认名称: ${this.displayName}`)
        }
      } catch (error) {
        this.displayName = `用户${this.message.sender_id}`
        console.error('获取消息发送者信息失败:', error)
      }
    }
  },
  computed: {
    content() {
      return this.message.content || ''
    },
    files() {
      return this.message.files || []
    },
    createdAt() {
      return this.message.created_at || new Date().toISOString()
    },
    formattedContent() {
      // 简单的文本格式化：将换行符转换为 <br>，将链接转换为可点击的链接
      return this.content
        .replace(/\n/g, '<br>')
        .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" class="message-link">$1</a>')
    }
  },
  methods: {
    formatTime(timestamp) {
      const date = new Date(timestamp)
      const now = new Date()
      const isToday = date.toDateString() === now.toDateString()
      
      if (isToday) {
        return date.toLocaleTimeString('zh-CN', { 
          hour: '2-digit', 
          minute: '2-digit' 
        })
      } else {
        return date.toLocaleDateString('zh-CN', {
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        })
      }
    },
    getFileName(file) {
      // 处理不同格式的文件对象
      if (typeof file === 'string') {
        // 如果是URL字符串
        const parts = file.split('/')
        return parts[parts.length - 1] || 'file'
      } else if (file.name) {
        // 如果是包含name属性的对象
        return file.name
      } else {
        return 'file'
      }
    },
    async handleFileClick(file) {
      try {
        let fileUrl = null
        
        // 根据文件对象格式处理
        if (typeof file === 'string') {
          // 直接URL
          fileUrl = file
        } else if (file.id) {
          // 如果文件有id，使用API获取URL
          const response = await enhancedApi.files.getFile(file.id)
          fileUrl = response.data.url
        } else if (file.url) {
          // 如果文件对象有url属性
          fileUrl = file.url
        }
        
        if (fileUrl) {
          // 创建一个临时链接并点击下载
          const link = document.createElement('a')
          link.href = fileUrl
          link.download = this.getFileName(file)
          document.body.appendChild(link)
          link.click()
          document.body.removeChild(link)
        }
      } catch (error) {
        console.error('文件下载失败:', error)
        alert('文件下载失败，请稍后重试')
      }
    }
  }
}
</script>

<style scoped>
.message-bubble {
  display: flex;
  align-items: flex-start;
  margin-bottom: var(--spacing-md);
  gap: var(--spacing-sm);
  animation: fadeIn 0.3s ease-in;
}

.message-bubble.is-mine {
  flex-direction: row-reverse;
}

.message-avatar {
  margin-top: 2px;
}

.message-content {
  max-width: 70%;
  position: relative;
}

.message-sender {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
  margin-bottom: var(--spacing-xs);
  padding-left: var(--spacing-sm);
}

.message-text {
  background-color: var(--bg-tertiary);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--border-radius);
  word-wrap: break-word;
  line-height: 1.4;
  position: relative;
}

.is-mine .message-text {
  background-color: var(--primary-color);
  color: var(--bg-primary);
  box-shadow: var(--glow-primary);
}

/* 对话气泡的小三角 */
.message-text::before {
  content: '';
  position: absolute;
  top: 8px;
  left: -8px;
  width: 0;
  height: 0;
  border-style: solid;
  border-width: 8px 8px 8px 0;
  border-color: transparent var(--bg-tertiary) transparent transparent;
}

.is-mine .message-text::before {
  left: auto;
  right: -8px;
  border-width: 8px 0 8px 8px;
  border-color: transparent transparent transparent var(--primary-color);
}

.message-time {
  font-size: var(--font-size-xs);
  color: var(--text-muted);
  margin-top: var(--spacing-xs);
  padding-left: var(--spacing-sm);
}

.is-mine .message-time {
  text-align: right;
  padding-right: var(--spacing-sm);
  padding-left: 0;
}

.message-files {
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-xs);
  margin-top: var(--spacing-xs);
  padding-left: var(--spacing-sm);
}

.is-mine .message-files {
  padding-left: 0;
  padding-right: var(--spacing-sm);
}

.file-attachment {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
  padding: var(--spacing-xs) var(--spacing-sm);
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  font-size: var(--font-size-xs);
  cursor: pointer;
  transition: all 0.2s ease;
}

.file-attachment:hover {
  background-color: var(--border-color);
  transform: translateY(-1px);
}

.is-mine .file-attachment {
  background-color: rgba(0, 0, 0, 0.2);
  border-color: rgba(255, 255, 255, 0.2);
}

.file-icon {
  color: var(--primary-color);
}

.is-mine .file-icon {
  color: var(--bg-primary);
}

.file-name {
  max-width: 150px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
}

.file-download-icon {
  margin-left: var(--spacing-xs);
  transition: transform 0.2s;
}

.file-attachment:hover .file-download-icon {
  transform: translateY(2px);
}

.message-link {
  color: var(--primary-color);
  text-decoration: underline;
}

.is-mine .message-link {
  color: var(--bg-primary);
  font-weight: 600;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .message-content {
    max-width: 80%;
  }
  
  .file-name {
    max-width: 100px;
  }
}
</style>