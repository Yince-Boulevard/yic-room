<template>
  <div v-if="currentChat" class="chat-detail-container">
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
            {{ chat && chat.members && chat.members.length ? chat.members.length : 0 }} 成员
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
      
      <div v-else-if="!messages || messages.length === 0" class="empty-messages">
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
        <div v-for="group in groupedMessages" :key="group.date">
          <!-- 日期分隔符 -->
          <div class="date-separator">
            <span>{{ formatDateHeader(group.date) }}</span>
          </div>
          
          <!-- 该日期的所有消息 -->
          <div 
            v-for="message in group.messages" 
            :key="message.id || message.temp_id || message.created_at"
            class="message-wrapper"
            :class="{ 'own-message': isCurrentUser(message.sender_id) }"
          >
            <MessageBubble 
              :message="message"
              :sender-name="getMessageSenderName(message.sender_id)"
              :is-mine="isCurrentUser(message.sender_id)"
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
      <div v-if="uploadedFiles && uploadedFiles.length > 0" class="file-preview-container">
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
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M14 2V8H20" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M12 13V17" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M9 15H15" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        
        <input 
          ref="fileInput" 
          type="file" 
          style="display: none" 
          multiple 
          @change="handleFileSelect"
        />
        
        <!-- 输入框 -->
        <textarea 
          v-model="messageText"
          class="message-input"
          placeholder="输入消息..."
          rows="1"
          @keydown.enter="handleEnterKey"
        ></textarea>
        
        <!-- 发送按钮 -->
        <button 
          class="send-btn" 
          @click="handleSendMessage"
          :disabled="!canSendMessage || loading"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M22 2L11 13" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M22 2L15 22L11 13L2 9L22 2Z" 
                  stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
      </div>
    </div>
    
    <!-- 成员列表侧边栏 -->
    <div class="members-sidebar" v-if="showMembersList">
      <div class="members-header">
        <h3>成员列表</h3>
        <button class="close-btn" @click="showMembersList = false">×</button>
      </div>
      
      <div class="members-list">
        <div 
          v-for="memberId in currentChat.members" 
          :key="memberId"
          class="member-item"
          :class="{ 'current-user': isCurrentUser(memberId) }"
        >
          <UserAvatar 
            :name="getMessageSenderName(memberId)"
            :user-id="memberId"
          />
          <div class="member-info">
            <span class="member-name">{{ getMessageSenderName(memberId) }}</span>
            <span v-if="isCurrentUser(memberId)" class="current-user-label">(您)</span>
          </div>
        </div>
      </div>
    </div>
  </div>
  
  <!-- 聊天不存在 - 移出容器外 -->
  <div v-else class="chat-not-found-page">
    <div class="chat-not-found">
      <h3>聊天不存在或已被删除</h3>
      <p>请选择其他聊天或创建新聊天</p>
    </div>
  </div>
</template>

<script>
import { mapActions, mapGetters } from 'vuex';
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
    },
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
      showInfo: false,
      // 缓存属性，用于优化消息分组计算
      cachedMessages: [],
      cachedGroups: []
    }
  },
  computed: {
      ...mapGetters({
        allChats: 'chats/allChats',
        allUsers: 'users/getAllUsers',
        getChatById: 'chats/getChatById',
        getMessagesByChatId: 'messages/getMessagesByChatId'
      }),
      
      // 从store获取消息列表
      messages() {
        // 确保id存在
        if (!this.id) {
          console.log('聊天ID不存在，返回空消息列表');
          return [];
        }
        
        // 尝试从getter获取消息
        let messagesList = [];
        try {
          messagesList = this.getMessagesByChatId(this.id) || [];
          // 确保返回的是数组
          if (!Array.isArray(messagesList)) {
            console.warn('从store获取的消息列表不是数组，返回空数组');
            messagesList = [];
          }
        } catch (error) {
          console.error('获取消息列表出错:', error);
          messagesList = [];
        }
        
        console.log(`从store获取聊天 ${this.id} 的消息，数量:`, messagesList.length);
        return messagesList;
      },
      
      // 优先使用store中的currentChat，如果不存在则从allChats中查找
      currentChat() {
        if (!this.id) return null;
        // 先尝试通过getter获取
        const chat = this.getChatById(this.id);
        if (chat) return chat;
        // 如果getter没有返回结果，从allChats中查找
        return this.allChats.find(chat => chat.id === this.id) || null;
      },
      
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
        // 优化消息分组逻辑，避免不必要的DOM重排和重渲染
        const messagesList = Array.isArray(this.messages) ? this.messages : [];
        
        // 检查消息列表是否与缓存相同（引用相等性检查）
        // 这是一个简单的优化，实际应用中可能需要更复杂的比较
        if (messagesList === this.cachedMessages && this.cachedGroups.length > 0) {
          return this.cachedGroups;
        }
        
        // 如果消息数量很少，或者有根本性变化，重新计算分组
        if (messagesList.length <= 20 || messagesList.length < this.cachedMessages.length) {
          return this.recalculateGroups(messagesList);
        }
        
        // 检查是否只是添加了新消息
        const newMessages = messagesList.slice(this.cachedMessages.length);
        if (newMessages.length > 0) {
          return this.addNewMessagesToGroups(newMessages);
        }
        
        // 如果是消息更新（如临时消息变为真实消息），尽量复用现有分组
        if (messagesList.length === this.cachedMessages.length) {
          return this.updateExistingGroups(messagesList);
        }
        
        // 其他情况，重新计算
        return this.recalculateGroups(messagesList);
      }
  },
  
  watch: {
      id: {
        handler(newId, oldId) {
          console.log('ChatDetail id变化:', oldId, '->', newId);
          if (newId) {
            // 重置加载状态
            this.hasMoreMessages = true;
            this.lastLoadedId = null;
            
            // 立即重置消息列表状态
            this.$store.commit('messages/SET_MESSAGES', { chatId: newId, messages: [] });
            
            // 清空缓存
            this.cachedMessages = [];
            this.cachedGroups = [];
            
            // 先获取聊天详情，然后再获取消息
            this.loadChatAndMessages();
          }
        },
        immediate: true
      },
      // 监听消息变化，优化滚动逻辑
    messages: {
      handler(newMessages, oldMessages) {
        // 确保消息是数组
        const oldMessagesArray = oldMessages && Array.isArray(oldMessages) ? oldMessages : [];
        const newMessagesArray = newMessages && Array.isArray(newMessages) ? newMessages : [];
        
        const oldCount = oldMessagesArray.length;
        const newCount = newMessagesArray.length;
        
        // 只在以下情况滚动：
        // 1. 初始加载时（oldCount === 0）
        // 2. 新消息数量明显增加（新增了多条消息，可能是历史加载）
        if (oldCount === 0 || newCount > (oldCount + 5)) {
          // 使用微任务队列确保DOM已更新
          this.$nextTick(() => {
            // 强制滚动到底部
            this.scrollToBottom({ force: true });
          });
        } else if (newCount > oldCount) {
          // 对于单条新消息的情况，只有当用户接近底部时才滚动
          this.$nextTick(() => {
            const container = this.$refs.messagesContainer;
            if (container) {
              const isNearBottom = container.scrollHeight - container.scrollTop - container.clientHeight < 50;
              if (isNearBottom) {
                this.scrollToBottom({ force: false });
              }
            }
          });
        }
      },
      deep: false  // 保持关闭深度监听，避免消息对象内部变化触发不必要的滚动
    }
    },
  
  methods: {
      ...mapActions({
        fetchMessages: 'messages/fetchMessages',
        sendMessage: 'messages/sendMessage',
        fetchUsers: 'users/fetchUsers',
        fetchChat: 'chats/fetchChat'
      }),
      
      // 完全重新计算分组
      recalculateGroups(messagesList) {
        const groups = {};
        
        messagesList.forEach(message => {
          if (!message) return;
          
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
        
        // 对每个日期分组内的消息按时间排序（从旧到新），确保最新消息显示在底部
        const sortedGroups = Object.values(groups).sort((a, b) => new Date(a.date) - new Date(b.date));
        sortedGroups.forEach(group => {
          group.messages.sort((a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0));
        });
        
        // 更新缓存
        this.cachedMessages = messagesList;
        this.cachedGroups = sortedGroups;
        
        return sortedGroups;
      },
      
      // 向现有分组添加新消息
      addNewMessagesToGroups(newMessages) {
        // 使用浅拷贝而非深拷贝，减少性能开销
        const updatedGroups = [...this.cachedGroups];
        
        // 为每条新消息找到或创建对应的日期分组
        newMessages.forEach(message => {
          if (!message || !message.created_at) return;
          
          const messageDate = new Date(message.created_at);
          const dateKey = `${messageDate.getFullYear()}-${String(messageDate.getMonth() + 1).padStart(2, '0')}-${String(messageDate.getDate()).padStart(2, '0')}`;
          
          // 查找对应的日期分组
          let dateGroup = updatedGroups.find(group => group.date === dateKey);
          
          if (!dateGroup) {
            // 如果没有找到，创建新分组
            dateGroup = {
              date: dateKey,
              messages: []
            };
            updatedGroups.push(dateGroup);
            // 重新排序以保持日期顺序
            updatedGroups.sort((a, b) => new Date(a.date) - new Date(b.date));
          }
          
          // 添加消息到对应的分组
          dateGroup.messages.push(message);
          // 对消息按时间排序，确保最新消息显示在底部
          dateGroup.messages.sort((a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0));
        });
        
        // 更新缓存
        this.cachedMessages = [...this.cachedMessages, ...newMessages];
        this.cachedGroups = updatedGroups;
        
        return updatedGroups;
      },
      
      // 更新现有分组中的消息（如临时消息变为真实消息）
      updateExistingGroups(messagesList) {
        const updatedGroups = JSON.parse(JSON.stringify(this.cachedGroups)); // 深拷贝现有分组
        
        // 由于我们无法简单地知道哪些消息被更新，我们需要重新构建今天的分组
        // 这比完全重新计算所有分组要高效
        const today = new Date();
        const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        
        // 筛选出今天的消息
        const todayMessages = messagesList.filter(message => {
          if (!message || !message.created_at) return false;
          const messageDate = new Date(message.created_at);
          const messageKey = `${messageDate.getFullYear()}-${String(messageDate.getMonth() + 1).padStart(2, '0')}-${String(messageDate.getDate()).padStart(2, '0')}`;
          return messageKey === todayKey;
        });
        
        // 对今天的消息按时间排序（从旧到新），确保最新消息显示在底部
        todayMessages.sort((a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0));
        
        // 更新今天的分组
        const todayGroupIndex = updatedGroups.findIndex(group => group.date === todayKey);
        if (todayGroupIndex !== -1) {
          updatedGroups[todayGroupIndex].messages = todayMessages;
        } else if (todayMessages.length > 0) {
          // 如果今天的分组不存在但有今天的消息，创建新分组
          updatedGroups.push({
            date: todayKey,
            messages: todayMessages
          });
          // 重新排序
          updatedGroups.sort((a, b) => new Date(a.date) - new Date(b.date));
        }
        
        // 更新缓存
        this.cachedMessages = messagesList;
        this.cachedGroups = updatedGroups;
        
        return updatedGroups;
      },
    
    // 加载聊天详情和消息
    async loadChatAndMessages() {
      if (!this.id) return;
      
      console.log('开始加载聊天详情和消息，聊天ID:', this.id);
      
      try {
        // 先获取聊天详情
        console.log('尝试获取聊天详情...');
        await this.fetchChat(this.id);
        
        // 验证currentChat是否已设置
        const chat = this.currentChat;
        console.log('聊天详情获取后的currentChat:', chat);
        
        if (!chat) {
          console.error('聊天详情获取失败，currentChat为空');
          // 如果获取不到聊天详情，创建一个临时的聊天对象
          const tempChat = {
            id: this.id,
            name: `聊天 ${this.id}`,
            type: 'group',
            members: [1, 2, 3]
          };
          // 更新store中的聊天列表
          this.$store.commit('chats/SET_CURRENT_CHAT', tempChat);
          console.log('已创建临时聊天对象:', tempChat);
        }
        
        console.log('聊天详情获取成功，现在获取消息');
        // 然后获取消息
        await this.fetchChatMessages();
      } catch (error) {
        console.error('加载聊天和消息失败:', error);
        // 即使出错，也尝试直接获取消息，以便在聊天详情获取失败的情况下仍能显示消息
        try {
          console.log('尝试直接获取消息...');
          await this.fetchChatMessages();
        } catch (fetchError) {
          console.error('直接获取消息也失败:', fetchError);
        }
      }
    },
    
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
        const query = {
          limit: 20,
          sort: 'asc' // 按时间升序获取消息，最旧的在前面
        };
        if (this.lastLoadedId) {
          query.afterId = this.lastLoadedId;
        }
        
        // 直接调用store的dispatch方法来确保正确更新store
        await this.$store.dispatch('messages/fetchMessages', {
          chatId: this.id,
          query
        });
        
        console.log(`成功获取聊天 ${this.id} 的消息`);
        
        // 计算属性会自动更新，不需要手动赋值
        const currentMessages = this.$store.getters['messages/getMessagesByChatId'](this.id) || [];
        
        console.log('从store获取到的消息列表数量:', currentMessages.length);
        console.log('从store获取到的消息列表:', currentMessages);
        
        // 移除模拟数据，只使用真实的数据库数据
        
        // 加载完消息后强制滚动到底部
        this.$nextTick(() => {
          this.scrollToBottom({ force: true });
        });
      } catch (error) {
        console.error('获取消息失败:', error);
        // 移除模拟消息，显示真实的错误状态
        console.log('API调用失败，但不添加模拟数据');
        
        // 加载完后强制滚动到底部
        this.$nextTick(() => {
          this.scrollToBottom({ force: true });
        });
      } finally {
        this.loading = false;
      }
    },
    
    // 生成模拟消息数据
    generateMockMessages() {
      const currentUserId = this.$store.state.auth?.user?.id || 1;
      const otherUserId = currentUserId === 1 ? 2 : 1;
      
      const now = new Date();
      const yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      
      return [
        {
          id: 'mock_1',
          content: '你好，这是一条模拟消息！',
          sender_id: otherUserId,
          created_at: yesterday.toISOString(),
          is_temp: false
        },
        {
          id: 'mock_2',
          content: '你好，很高兴认识你！',
          sender_id: currentUserId,
          created_at: yesterday.toISOString(),
          is_temp: false
        },
        {
          id: 'mock_3',
          content: '今天过得怎么样？',
          sender_id: otherUserId,
          created_at: now.toISOString(),
          is_temp: false
        },
        {
          id: 'mock_4',
          content: '很好，谢谢！你呢？',
          sender_id: currentUserId,
          created_at: new Date(now.getTime() + 1000 * 60).toISOString(),
          is_temp: false
        }
      ];
    },
    
    async loadMoreMessages() {
      if (!this.id || !this.hasMoreMessages || this.loading) return;
      
      // 确保messages存在且是数组
      const messagesList = this.messages || [];
      const oldestMessage = messagesList.length > 0 ? messagesList[0] : null;
      if (!oldestMessage) {
        this.hasMoreMessages = false;
        return;
      }
      
      this.lastLoadedId = oldestMessage.id;
      await this.fetchChatMessages();
    },
    
    async handleSendMessage() {
      // 优化消息发送逻辑，避免不必要的滚动
      if (!this.canSendMessage || !this.id) {
        return;
      }
      
      const messageData = {
        content: this.messageText.trim(),
        files: []
      };
      
      try {
        this.loading = true;
        
        // 创建临时消息并添加到store
        const currentUserId = this.$store.state.auth?.user?.id || 1;
        const tempMessage = {
          id: 'temp_' + Date.now(),
          content: messageData.content,
          sender_id: currentUserId,
          created_at: new Date().toISOString(),
          is_temp: true
        };
        
        // 记录添加临时消息前的滚动位置
        const messagesContainer = this.$refs.messagesContainer;
        const shouldKeepScroll = messagesContainer && (messagesContainer.scrollHeight - messagesContainer.scrollTop - messagesContainer.clientHeight < 20);
        
        // 添加临时消息
        this.$store.commit('messages/ADD_MESSAGE', { chatId: this.id, message: tempMessage });
        this.messageText = '';
        
        // 只有在添加消息前用户在底部时才滚动到底部
        if (shouldKeepScroll) {
          this.$nextTick(() => {
            this.scrollToBottom({ force: true });
          });
        }
        
        // 发送消息
        const sentMessage = await this.sendMessage({
          chatId: this.id,
          messageData
        });
        
        // 更新临时消息为真实消息时不触发滚动
        if (sentMessage && sentMessage.id) {
          const finalMessage = {
            ...tempMessage,
            id: sentMessage.id,
            is_temp: false,
            // 保留相同的created_at时间戳，避免排序变化
            created_at: tempMessage.created_at
          };
          
          // 更新消息但不触发额外的滚动
          this.$store.commit('messages/UPDATE_MESSAGE', { 
            chatId: this.id, 
            tempId: tempMessage.id, 
            message: finalMessage 
          });
          
          // 临时消息更新为真实消息后，确保不会引起视图抖动
          this.$nextTick(() => {
            // 只在需要时进行微调，避免完整滚动
            if (shouldKeepScroll && this.$refs.messagesContainer) {
              const container = this.$refs.messagesContainer;
              // 直接设置滚动位置，避免重排引起的闪烁
              container.scrollTop = container.scrollHeight - container.clientHeight;
            }
          });
        }
      } catch (error) {
        console.error('发送消息失败:', error);
        alert('消息发送失败，请稍后重试');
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
    
    scrollToBottom(options = { force: false }) {
      // 优化滚动逻辑
      if (this.$refs && this.$refs.messagesContainer) {
        try {
          const container = this.$refs.messagesContainer;
          
          // 获取当前滚动状态
          const currentScrollTop = container.scrollTop;
          const scrollHeight = container.scrollHeight;
          const clientHeight = container.clientHeight;
          
          // 判断是否需要滚动到底部
          // 1. 如果强制滚动
          // 2. 如果用户已经在底部附近（允许有一些误差）
          const isNearBottom = scrollHeight - (currentScrollTop + clientHeight) < 20; // 进一步缩小阈值
          const shouldScroll = options.force || isNearBottom;
          
          if (shouldScroll) {
            // 使用requestAnimationFrame确保DOM已更新
            requestAnimationFrame(() => {
              // 记录滚动前的高度，处理可能的DOM更新
              const newScrollHeight = container.scrollHeight;
              const newClientHeight = container.clientHeight;
              
              // 直接滚动到底部，避免平滑滚动可能导致的闪烁问题
              container.scrollTop = newScrollHeight - newClientHeight;
            });
          }
        } catch (error) {
          console.error('滚动到底部时出错:', error);
        }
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
    
    // 获取发送者名称
    getMessageSenderName(senderId) {
      const sender = this.getMessageSender(senderId);
      return sender ? sender.fullname : `用户${senderId || '未知'}`;
    },
    
    // 判断是否是当前用户发送的消息
    isCurrentUser(senderId) {
      try {
        // 获取当前用户ID并确保为字符串
        const currentUserId = String(this.$store.state.auth?.user?.id || 1);
        // 确保senderId是字符串并处理可能的null/undefined
        const normalizedSenderId = String(senderId || '');
        
        console.log('检查消息是否为当前用户发送:', normalizedSenderId, '当前用户ID:', currentUserId);
        const isCurrent = normalizedSenderId === currentUserId;
        console.log('消息是否为当前用户发送:', isCurrent);
        
        return isCurrent;
      } catch (error) {
        console.error('isCurrentUser判断出错:', error);
        // 出错时返回false作为默认值
        return false;
      }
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
    // 确保组件完全渲染后再加载数据并滚动到底部
    this.$nextTick(() => {
      // 加载聊天数据和消息
      this.loadChatAndMessages().then(() => {
        // 数据加载完成后，强制滚动到底部，确保默认显示最新消息
        this.$nextTick(() => {
          this.scrollToBottom({ force: true });
        });
      });
    });
  }
};
</script>

<style scoped>
.chat-detail-container {
  display: flex;
  flex-direction: column;
  height: 100vh; /* 确保容器充满整个视口高度 */
  background-color: var(--bg-white);
  overflow: hidden;
  position: relative;
}

/* 确保整个页面布局正确 */
html, body {
  margin: 0;
  padding: 0;
  height: 100%;
  overflow: hidden;
}

/* 聊天不存在页面 */
.chat-not-found-page {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  width: 100%;
  background-color: var(--bg-primary);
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

.chat-meta h3 {
  margin: 0 0 var(--spacing-xs) 0;
  font-size: var(--font-size-lg);
  color: var(--text-primary);
}

.chat-status {
  margin: 0;
  font-size: var(--font-size-sm);
  color: var(--text-secondary);
}

.chat-actions {
  display: flex;
  gap: var(--spacing-sm);
}

.action-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: var(--spacing-sm);
  border-radius: 50%;
  transition: all 0.2s;
}

.action-btn:hover {
  background-color: var(--bg-hover);
  color: var(--primary-color);
}

.online-indicator {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 12px;
  height: 12px;
  background-color: #4CAF50;
  border: 2px solid var(--bg-white);
  border-radius: 50%;
}

/* 消息容器 */
.messages-container {
  flex: 1; /* 占据剩余空间 */
  overflow-y: auto;
  padding: var(--spacing-lg);
  background-color: var(--bg-primary);
  scroll-behavior: smooth;
  min-height: 0; /* 允许flex子项缩小到内容以下 */
}

.loading-container {
  display: flex;
  justify-content: center;
  align-items: center;
  padding: var(--spacing-xl);
}

.loading {
  border: 3px solid var(--bg-hover);
  border-radius: 50%;
  border-top: 3px solid var(--primary-color);
  width: 20px;
  height: 20px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.empty-messages {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: var(--text-secondary);
  font-size: var(--font-size-md);
}

.load-more-container {
  display: flex;
  justify-content: center;
  margin-bottom: var(--spacing-md);
}

.load-more-btn {
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--border-radius);
  cursor: pointer;
  transition: all 0.2s;
  font-size: var(--font-size-sm);
}

.load-more-btn:hover:not(:disabled) {
  background-color: var(--bg-hover);
  color: var(--text-primary);
}

.load-more-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 日期分隔符 */
.date-separator {
  display: flex;
  justify-content: center;
  margin: var(--spacing-lg) 0;
}

.date-separator span {
  background-color: var(--bg-secondary);
  color: var(--text-secondary);
  padding: var(--spacing-xs) var(--spacing-md);
  border-radius: var(--border-radius);
  font-size: var(--font-size-sm);
}

/* 消息包装器 */
.message-wrapper {
  display: flex;
  margin-bottom: var(--spacing-md);
}

.message-wrapper.own-message {
  justify-content: flex-end;
}

/* 消息输入容器 */
.message-input-container {
  background-color: var(--bg-white);
  border-top: 1px solid var(--border-color);
  padding: var(--spacing-md);
  flex-shrink: 0; /* 防止底部被压缩 */
  height: auto; /* 默认高度自适应内容 */
  max-height: 15vh; /* 进一步限制最大高度为视口的15% */
  min-height: 80px; /* 确保有最小高度 */
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05); /* 添加轻微阴影提升视觉效果 */
  position: sticky;
  bottom: 0;
  z-index: 10;
}

/* 文件预览 */
.file-preview-container {
  margin-bottom: var(--spacing-sm); /* 减少底部间距 */
  display: flex;
  flex-wrap: wrap;
  gap: var(--spacing-sm);
  max-height: 100px; /* 限制文件预览区域的最大高度 */
  overflow-y: auto; /* 当文件过多时显示滚动条 */
}

.file-preview {
  display: flex;
  align-items: center;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  padding: var(--spacing-xs) var(--spacing-sm);
  max-width: 100%;
}

.file-icon {
  width: 32px;
  height: 32px;
  background-color: var(--primary-color-light);
  color: var(--primary-color);
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: var(--border-radius);
  font-size: var(--font-size-sm);
  font-weight: bold;
  margin-right: var(--spacing-sm);
}

.file-info {
  flex: 1;
  min-width: 0;
}

.file-name {
  font-size: var(--font-size-sm);
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.file-size {
  font-size: var(--font-size-xs);
  color: var(--text-secondary);
}

.remove-file-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: var(--spacing-xs);
  border-radius: 50%;
  margin-left: var(--spacing-xs);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
}

.remove-file-btn:hover {
  background-color: var(--bg-hover);
  color: var(--danger-color);
}

/* 输入工具栏 */
.input-toolbar {
  display: flex;
  align-items: flex-end;
  gap: var(--spacing-sm);
}

.toolbar-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  padding: var(--spacing-sm);
  border-radius: var(--border-radius);
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.toolbar-btn:hover {
  background-color: var(--bg-hover);
  color: var(--primary-color);
}

.message-input {
  flex: 1;
  min-height: 40px;
  max-height: 80px; /* 保持最大高度 */
  height: 40px; /* 固定初始高度 */
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius);
  resize: none; /* 禁止手动调整大小 */
  font-family: inherit;
  font-size: var(--font-size-md);
  color: var(--text-primary);
  outline: none;
  transition: border-color 0.2s;
  overflow-y: auto; /* 当内容超出时自动显示滚动条 */
}

.message-input:focus {
  border-color: var(--primary-color);
}

.send-btn {
  background-color: var(--primary-color);
  border: none;
  color: white;
  cursor: pointer;
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--border-radius);
  transition: all 0.2s;
  display: flex;
  align-items: center;
  justify-content: center;
}

.send-btn:hover:not(:disabled) {
  background-color: var(--primary-color-dark);
}

.send-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 上传成功提示 */
.upload-success-message {
  position: absolute;
  bottom: 80px;
  left: 50%;
  transform: translateX(-50%);
  background-color: var(--success-color);
  color: white;
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--border-radius);
  display: flex;
  align-items: center;
  gap: var(--spacing-sm);
  box-shadow: var(--shadow-md);
}

.clear-message-btn {
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  font-size: var(--font-size-lg);
  padding: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 成员侧边栏 */
.members-sidebar {
  position: fixed;
  top: 0;
  right: 0;
  width: 300px;
  height: 100%;
  background-color: var(--bg-white);
  box-shadow: var(--shadow-lg);
  z-index: 100;
  display: flex;
  flex-direction: column;
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}

.members-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--spacing-md);
  border-bottom: 1px solid var(--border-color);
}

.members-header h3 {
  margin: 0;
  font-size: var(--font-size-lg);
  color: var(--text-primary);
}

.close-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  cursor: pointer;
  font-size: var(--font-size-xl);
  padding: var(--spacing-xs);
  transition: color 0.2s;
}

.close-btn:hover {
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
  border-radius: var(--border-radius);
  margin-bottom: var(--spacing-sm);
  transition: background-color 0.2s;
}

.member-item:hover {
  background-color: var(--bg-hover);
}

.member-item.current-user {
  background-color: var(--primary-color-light);
}

.member-info {
  display: flex;
  align-items: center;
  gap: var(--spacing-xs);
}

.member-name {
  font-size: var(--font-size-md);
  color: var(--text-primary);
}

.current-user-label {
  font-size: var(--font-size-sm);
  color: var(--primary-color);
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