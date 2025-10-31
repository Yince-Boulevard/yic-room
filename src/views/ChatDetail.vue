<template>
  <div class="chat-detail-container" v-if="currentChat">
    <!-- 聊天头部信息 -->
    <div class="chat-header">
      <div class="chat-info" @click="toggleMembersList">
        <div class="avatar-container">
          <UserAvatar 
            :name="currentChat.name" 
            :src="currentChat.avatar"
          />
          <span v-if="isOnline" class="online-indicator"></span>
        </div>
        <div class="chat-meta">
          <h3 class="chat-title">{{ chatTitle }}</h3>
          <p class="chat-status" v-if="currentChat.type === 'single'">
            {{ chatStatus }}
          </p>
          <p class="chat-status" v-else>
            {{ chat.members.length }} 成员
          </p>
        </div>
      </div>
      
      <div class="chat-actions">
        <button class="action-btn" @click="showInfo = true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 8V12L15 15" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <circle cx="12" cy="12" r="9" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <button class="action-btn" @click="showMembersList = !showMembersList">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M16 21V19C16 17.9391 15.5786 16.9217 14.8284 16.1716C14.0783 15.4214 13.0609 15 12 15C10.9391 15 9.92172 15.4214 9.17157 16.1716C8.42143 16.9217 8 17.9391 8 19V21" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
    
    <!-- 消息列表 -->
    <div class="messages-container" ref="messagesContainer">
      <div v-if="loading" class="loading-container">
        <div class="loading"></div>
      </div>
      
      <div v-else-if="messages.length === 0" class="empty-messages">
        没有消息，开始聊天吧！
      </div>
      
      <div v-else>
        <!-- 加载更多按钮 -->
        <div class="load-more-container" v-if="hasMoreMessages">
          <button class="load-more-btn" @click="loadMoreMessages" :disabled="loading">
            加载更多
          </button>
        </div>
        
        <!-- 消息分组和渲染 -->
        <div v-for="(group, index) in groupedMessages" :key="index">
          <!-- 日期分隔符 -->
          <div class="date-separator">
            <span>{{ formatDateHeader(group.date) }}</span>
          </div>
          
          <!-- 该日期的所有消息 -->
          <div v-for="message in group.messages" :key="message.id || message.temp_id" class="message-wrapper" :class="{ 'own-message': isCurrentUser(message.sender_id) }">
            <MessageBubble 
              :message="message"
              :sender="getMessageSender(message.sender_id)"
              :is-own="isCurrentUser(message.sender_id)"
            />
          </div>
        </div>
      </div>
    </div>
    
    <!-- 上传成功提示 -->
    <div v-if="uploadSuccessMessage" class="upload-success-message">
      {{ uploadSuccessMessage }}
      <button class="clear-message-btn" @click="clearUploadMessage">×</button>
    </div>
    
    <!-- 消息输入工具栏 -->
    <div class="message-input-container">
      <!-- 文件预览区域 -->
      <div v-if="uploadedFiles.length > 0" class="file-preview-container">
        <div v-for="(file, index) in uploadedFiles" :key="index" class="file-preview">
          <div class="file-icon">{{ getFileExtension(file.name) }}</div>
          <div class="file-info">
            <div class="file-name">{{ file.name }}</div>
            <div class="file-size">{{ formatFileSize(file.size) }}</div>
          </div>
          <button class="remove-file-btn" @click="removeFile(index)">×</button>
        </div>
      </div>
      
      <!-- 输入工具栏 -->
      <div class="input-toolbar">
        <button class="toolbar-btn" @click="triggerFileUpload">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <polyline points="17 8 12 3 7 8" 
                      stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <line x1="12" y1="3" x2="12" y2="15" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <button class="toolbar-btn">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <circle cx="12" cy="12" r="10" 
                    stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M8 14S9 10 12 10s4 4 4 4" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <line x1="9" y1="9" x2="9.01" y2="9" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <line x1="15" y1="9" x2="15.01" y2="9" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <button class="toolbar-btn">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M14.5 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V7.5L14.5 2z" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <polyline points="14 2 14 8 20 8" 
                      stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M16 13H8" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M16 17H8" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M10 9H8" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
      
      <!-- 消息输入框 -->
      <div class="message-input-wrapper">
        <textarea 
          v-model="messageText" 
          class="message-input" 
          placeholder="输入消息..." 
          @keydown="handleEnterKey"
          rows="1"
        ></textarea>
        <button class="send-btn" @click="handleSendMessage" :disabled="!canSendMessage || loading">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <line x1="22" y1="2" x2="11" y2="13" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2" 
                     stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
    
    <!-- 隐藏的文件输入 -->
    <input type="file" ref="fileInput" style="display: none" multiple @change="handleFileSelect">
    
    <!-- 成员列表侧边栏 -->
    <div class="members-sidebar" :class="{ 'visible': showMembersList }">
      <div class="sidebar-header">
        <h3>群成员</h3>
        <button class="close-btn" @click="showMembersList = false">×</button>
      </div>
      <div class="members-list">
        <div v-for="member in chat.members" :key="member.id" class="member-item">
          <UserAvatar :name="member.fullname" :src="member.avatar" />
          <div class="member-info">
            <div class="member-name">{{ member.fullname }}</div>
            <div class="member-email">{{ member.email }}</div>
          </div>
          <span v-if="isUserOnline(member.id)" class="online-badge">在线</span>
        </div>
      </div>
    </div>
  </div>
  
  <!-- 聊天不存在页面 -->
  <div class="chat-not-found" v-else>
    <h3>选择一个聊天开始对话</h3>
    <p>点击左侧列表中的聊天开始交流</p>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex';
import MessageBubble from '../components/MessageBubble.vue';
import UserAvatar from '../components/UserAvatar.vue';

export default {
  name: 'ChatDetail',
  components: {
    MessageBubble,
    UserAvatar
  },
  props: {
    id: {
      type: Number,
      default: null
    }
  },
  data() {
    return {
      messageText: '',
      loading: false,
      hasMoreMessages: true,
      lastLoadedId: null,
      uploadedFiles: [],
      uploadSuccessMessage: '',
      showMembersList: false,
      showInfo: false
    }
  },
  computed: {
    ...mapGetters({
      messages: 'messages/getMessagesByChatId',
      currentChat: 'chats/getChatById',
      allUsers: 'users/getAllUsers'
    }),
    
    chat() {
      return this.currentChat || { members: [] }
    },
    
    chatTitle() {
      if (!this.currentChat) return '';
      
      if (this.currentChat.type === 'single') {
        // 单聊时，显示对方的名字
        const otherMemberId = this.currentChat.members.find(id => id !== (this.$store.state.auth?.user?.id || 1));
        const otherMember = this.$store.getters['users/getUserById'](otherMemberId);
        return otherMember ? otherMember.fullname : '未知用户';
      } else {
        // 群聊时，显示群名
        return this.currentChat.name || '群聊';
      }
    },
    
    chatStatus() {
      if (this.currentChat?.type !== 'single') return '';
      
      const otherMemberId = this.currentChat.members.find(id => id !== (this.$store.state.auth?.user?.id || 1));
      return this.isUserOnline(otherMemberId) ? '在线' : '离线';
    },
    
    isOnline() {
      if (this.currentChat?.type !== 'single') return false;
      
      const otherMemberId = this.currentChat.members.find(id => id !== (this.$store.state.auth?.user?.id || 1));
      return this.isUserOnline(otherMemberId);
    },
    
    canSendMessage() {
      return this.messageText.trim().length > 0 || this.uploadedFiles.length > 0;
    },
    

    
    groupedMessages() {
      // 对消息按日期分组
      const groups = {};
      
      this.messages.forEach(message => {
        const date = new Date(message.created_at || Date.now());
        const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        
        if (!groups[dateKey]) {
          groups[dateKey] = {
            date: dateKey,
            messages: []
          };
        }
        
        groups[dateKey].messages.push(message);
      });
      
      // 按日期排序
      return Object.values(groups).sort((a, b) => new Date(a.date) - new Date(b.date));
    }
  },
  
  watch: {
      id: {
        handler(newId, oldId) {
          if (newId && newId !== oldId) {
            // 重置加载状态
            this.hasMoreMessages = true;
            this.lastLoadedId = null;
            
            // 加载新聊天的消息
            this.fetchChatMessages();
          }
        },
        immediate: true
      }
    },
  
  methods: {
    ...mapActions({
      fetchMessages: 'messages/fetchMessages',
      sendMessage: 'messages/sendMessage',
      fetchUsers: 'users/fetchUsers'
    }),
    
    async fetchChatMessages() {
      console.log('开始获取消息...');
      console.log('当前聊天ID:', this.id);
      
      if (!this.id) {
        console.log('没有聊天ID，无法获取消息');
        return;
      }
      
      try {
        this.loading = true;
        console.log('调用fetchMessages action...');
        const result = await this.fetchMessages({
          chatId: this.id,
          beforeId: this.lastLoadedId
        });
        
        console.log('fetchMessages返回结果:', result);
        
        // 计算属性会自动更新，不需要手动赋值
      const currentMessages = this.$store.getters['messages/getMessagesByChatId'](this.id) || [];
        
        console.log('从store获取到的消息列表数量:', currentMessages.length);
        console.log('从store获取到的消息列表:', currentMessages);
        console.log('获取到的用户列表:', this.allUsers);
        
        // 加载完消息后滚动到底部
        this.$nextTick(() => {
          this.scrollToBottom();
        });
      } catch (error) {
        console.error('获取消息失败:', error);
      } finally {
        this.loading = false;
      }
    },
    
    async loadMoreMessages() {
      if (!this.id || !this.hasMoreMessages || this.loading) return;
      
      const oldestMessage = this.messages.length > 0 ? this.messages[0] : null;
      if (!oldestMessage) {
        this.hasMoreMessages = false;
        return;
      }
      
      this.lastLoadedId = oldestMessage.id;
      await this.fetchChatMessages();
    },
    
    async handleSendMessage() {
      console.log('开始发送消息...');
      if (!this.canSendMessage || !this.id) {
        console.log('无法发送消息');
        return;
      }
      
      // 准备发送的数据
      const messageData = {
        content: this.messageText.trim(),
        files: []
      };
      
      try {
        this.loading = true;
        
        // 获取当前用户ID
        const currentUserId = this.$store.state.auth?.user?.id || 1;
        console.log('当前用户ID:', currentUserId);
        
        // 发送消息
        console.log('正在发送消息到聊天', this.id, ':', messageData);
        const sentMessage = await this.sendMessage({
          chatId: this.id,
          messageData
        });
        
        console.log('消息发送成功:', sentMessage);
        
        // 清空输入
        this.messageText = '';
        
        // 重新获取最新消息列表
        console.log('重新获取最新消息列表...');
        await this.fetchChatMessages();
        
        // 滚动到底部
        this.$nextTick(() => {
          this.scrollToBottom();
        });
        
      } catch (error) {
        console.error('发送消息失败:', error);
      } finally {
        this.loading = false;
      }
    },
    
    handleEnterKey(event) {
      // 如果按下了Shift+Enter，添加换行
      if (event.shiftKey) return;
      
      // 否则发送消息
      this.handleSendMessage();
    },
    
    sendMessage() {
      this.handleSendMessage();
    },
    
    triggerFileUpload() {
      this.$refs.fileInput.click();
    },
    
    handleFileSelect(event) {
      const files = Array.from(event.target.files);
      if (files.length > 0) {
        this.uploadedFiles = [...this.uploadedFiles, ...files];
        this.uploadSuccessMessage = `成功添加 ${files.length} 个文件`;
        setTimeout(() => {
          this.clearUploadMessage();
        }, 3000);
      }
      // 清空input，允许重复选择相同的文件
      event.target.value = '';
    },
    
    removeFile(index) {
      this.uploadedFiles.splice(index, 1);
    },
    
    clearUploadMessage() {
      this.uploadSuccessMessage = '';
    },
    
    scrollToBottom() {
      if (this.$refs.messagesContainer) {
        // 使用setTimeout确保在DOM更新后执行
        setTimeout(() => {
          this.$refs.messagesContainer.scrollTop = this.$refs.messagesContainer.scrollHeight;
        }, 100);
      }
    },
    
    formatDateHeader(dateStr) {
      const date = new Date(dateStr);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      
      if (date.toDateString() === today.toDateString()) {
        return '今天';
      } else if (date.toDateString() === yesterday.toDateString()) {
        return '昨天';
      } else {
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      }
    },
    
    // 获取消息发送者信息
    getMessageSender(senderId) {
      console.log('正在查找发送者ID:', senderId);
      const user = this.$store.getters['users/getUserById'](senderId);
      console.log('从store获取到的用户信息:', user);
      if (user) {
        console.log('找到用户，返回:', user.fullname);
        return user;
      }
      
      // 如果store中没有，返回默认用户信息
      console.log('未找到用户ID:', senderId, '的信息');
      return { fullname: '用户 ' + senderId, id: senderId };
    },
    
    // 判断是否是当前用户发送的消息
    isCurrentUser(userId) {
      // 从store中获取当前登录用户的ID，如果没有则使用默认值1
      const currentUserId = this.$store.state.auth?.user?.id || 1;
      console.log('判断消息发送者ID:', userId, '是否是当前用户:', currentUserId, '结果:', userId === currentUserId);
      return userId === currentUserId;
    },
    
    isUserOnline(userId) {
      // 简化处理：模拟在线状态
      return [2, 3].includes(userId); // 假设用户2和3在线
    },
    
    getFileExtension(filename) {
      const parts = filename.split('.');
      return parts.length > 1 ? parts[parts.length - 1].toUpperCase() : 'FILE';
    },
    
    formatFileSize(bytes) {
      if (bytes < 1024) return bytes + ' B';
      else if (bytes < 1048576) return (bytes / 1024).toFixed(2) + ' KB';
      else return (bytes / 1048576).toFixed(2) + ' MB';
    },
    
    toggleMembersList() {
      this.showMembersList = !this.showMembersList;
    }
  },
  
  mounted() {
    this.fetchUsers();
    this.fetchChatMessages();
  }
}
</script>

<style scoped>
.chat-detail-container {
  display: flex;
  flex-direction: column;
  height: 100%;
  background-color: var(--bg-white);
  overflow: hidden;
}

/* 聊天头部 */
.chat-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-md);
  background-color: var(--bg-secondary);
  border-bottom: 1px solid var(--border-color);
  flex-shrink: 0; /* 防止头部被压缩 */
}

.chat-info {
  display: flex;
  align-items: center;
  cursor: pointer;
  flex: 1;
}

.avatar-container {
  position: relative;
  margin-right: var(--spacing-md);
}

.chat-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: var(--font-size-md);
}

.online-indicator {
  position: absolute;
  width: 12px;
  height: 12px;
  background-color: var(--success-color);
  border-radius: 50%;
  bottom: 0;
  right: 0;
  border: 2px solid var(--bg-secondary);
  box-shadow: var(--glow-success);
}

.chat-meta {
  flex: 1;
}

.chat-title {
  font-size: var(--font-size-md);
  font-weight: 600;
  margin-bottom: 2px;
  color: var(--text-primary);
}

.chat-status {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
}

.chat-actions {
  display: flex;
  gap: var(--spacing-sm);
}

.action-btn {
  width: 36px;
  height: 36px;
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

.action-btn:hover {
  background-color: var(--bg-tertiary);
  color: var(--text-primary);
}

/* 消息列表 */
.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: var(--spacing-lg);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-lg);
  min-height: 0; /* 确保在flex布局中内容正确滚动 */
  /* 移除height: 0，使用更标准的flex布局方式 */
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: var(--spacing-xl);
}

.empty-messages {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: var(--text-muted);
  font-size: var(--font-size-sm);
}

.date-separator {
  text-align: center;
  margin: var(--spacing-lg) 0;
}

.date-separator span {
  background-color: var(--bg-tertiary);
  color: var(--text-secondary);
  font-size: var(--font-size-xs);
  padding: var(--spacing-xs) var(--spacing-sm);
  border-radius: var(--border-radius-sm);
  border: 1px solid var(--border-color);
}

.load-more-container {
  display: flex;
  justify-content: center;
  margin-top: var(--spacing-md);
}

.load-more-btn {
  font-size: var(--font-size-sm);
  padding: var(--spacing-xs) var(--spacing-md);
}

/* 消息输入区域 */
.message-input-container {
  padding: var(--spacing-md);
  background-color: var(--bg-secondary);
  border-top: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  gap: var(--spacing-md);
  flex-shrink: 0; /* 确保输入框固定在底部不被压缩 */
}

.file-preview-container {
  display: flex;
  flex-direction: column;
  gap: var(--spacing-sm);
  max-height: 200px;
  overflow-y: auto;
}

.file-preview {
  display: flex;
  align-items: center;
  padding: var(--spacing-sm);
  background-color: var(--bg-tertiary);
  border-radius: var(--border-radius-md);
  border: 1px solid var(--border-color);
}

.file-icon {
  width: 32px;
  height: 32px;
  background-color: var(--primary-color);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  font-size: var(--font-size-xs);
  border-radius: var(--border-radius-sm);
  margin-right: var(--spacing-sm);
}

.file-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.file-name {
  font-size: var(--font-size-sm);
  color: var(--text-primary);
  font-weight: 500;
}

.file-size {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
}

.remove-file-btn {
  width: 24px;
  height: 24px;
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

.remove-file-btn:hover {
  background-color: var(--error-color);
  color: white;
  border-color: var(--error-color);
}

/* 文件上传成功消息样式 */
.upload-success-message {
  background-color: #e6f7ff;
  border: 1px solid #91d5ff;
  border-radius: var(--border-radius-md);
  padding: var(--spacing-sm) var(--spacing-md);
  margin-bottom: var(--spacing-sm);
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: #1890ff;
  font-size: var(--font-size-sm);
}

.clear-message-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  font-size: 18px;
  cursor: pointer;
  padding: 0 4px;
  margin-left: var(--spacing-sm);
}

.clear-message-btn:hover {
  color: var(--text-primary);
}

.input-toolbar {
  display: flex;
  gap: var(--spacing-sm);
}

.toolbar-btn {
  width: 36px;
  height: 36px;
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

.toolbar-btn:hover {
  background-color: var(--bg-tertiary);
  color: var(--text-primary);
}

.message-input-wrapper {
  display: flex;
  gap: var(--spacing-sm);
}

.message-input {
  flex: 1;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-md);
  background-color: var(--bg-tertiary);
  color: var(--text-primary);
  resize: none;
  font-family: inherit;
  font-size: var(--font-size-sm);
  line-height: 1.4;
  min-height: 40px;
  max-height: 120px;
}

.message-input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: var(--glow-primary);
}

.send-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--primary-color);
  color: white;
  border: none;
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.send-btn:hover:not(:disabled) {
  background-color: var(--primary-hover);
  box-shadow: var(--glow-primary);
}

.send-btn:disabled {
  background-color: var(--bg-tertiary);
  color: var(--text-muted);
  cursor: not-allowed;
}

/* 成员列表侧边栏 */
.members-sidebar {
  position: absolute;
  right: 0;
  top: 0;
  width: 300px;
  height: 100%;
  background-color: var(--bg-secondary);
  border-left: 1px solid var(--border-color);
  transform: translateX(100%);
  transition: transform 0.3s ease;
  z-index: 10;
  display: flex;
  flex-direction: column;
}

.members-sidebar.visible {
  transform: translateX(0);
}

.sidebar-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--spacing-md);
  border-bottom: 1px solid var(--border-color);
}

.sidebar-header h3 {
  font-size: var(--font-size-md);
  font-weight: 600;
  color: var(--text-primary);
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

.members-list {
  flex: 1;
  overflow-y: auto;
  padding: var(--spacing-md);
}

.member-item {
  display: flex;
  align-items: center;
  padding: var(--spacing-sm);
  border-radius: var(--border-radius-md);
  margin-bottom: var(--spacing-xs);
  transition: background-color 0.2s ease;
}

.member-item:hover {
  background-color: var(--bg-tertiary);
}

.member-info {
  flex: 1;
  margin-left: var(--spacing-sm);
}

.member-name {
  font-size: var(--font-size-sm);
  font-weight: 500;
  color: var(--text-primary);
}

.member-email {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
}

.online-badge {
  font-size: var(--font-size-xs);
  color: var(--success-color);
  font-weight: 500;
}

/* 聊天不存在页面 */
.chat-not-found {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--text-secondary);
}

.chat-not-found h3 {
  margin-bottom: var(--spacing-md);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .chat-header {
    padding: var(--spacing-sm);
  }
  
  .messages-container {
    padding: var(--spacing-md);
  }
  
  .message-input-container {
    padding: var(--spacing-sm);
  }
  
  .members-sidebar {
    width: 100%;
  }
}
</style>