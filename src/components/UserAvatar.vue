<template>
  <div class="user-avatar" :style="avatarStyle">
    <span v-if="!avatarSrc">{{ initials }}</span>
    <img v-else :src="avatarSrc" :alt="displayName" class="avatar-img" />
    <span v-if="isUserOnline" class="online-indicator"></span>
  </div>
</template>

<script>
export default {
  name: 'UserAvatar',
  props: {
    user: {
      type: Object,
      default: null
    },
    name: {
      type: String,
      default: ''
    },
    src: {
      type: String,
      default: ''
    },
    size: {
      type: [Number, String],
      default: 40
    },
    isOnline: {
      type: Boolean,
      default: false
    },
    userId: {
      type: Number,
      default: 0
    }
  },
  computed: {
    displayName() {
      if (this.user && this.user.fullname) return this.user.fullname
      return this.name || '?'
    },
    avatarSrc() {
      if (this.user && this.user.avatar) return this.user.avatar
      return this.src || ''
    },
    userIdentifier() {
      if (this.user && this.user.id) return this.user.id
      return this.userId || 0
    },
    isUserOnline() {
      // 支持直接传入isOnline或者基于用户ID判断
      if (typeof this.isOnline === 'boolean') return this.isOnline
      // 模拟在线状态：ID为2和3的用户在线
      return [2, 3].includes(this.userIdentifier)
    },
    initials() {
      if (!this.displayName) return '?'
      return this.displayName
        .split(' ') // 按空格分割名字
        .map(part => part[0]) // 获取每个部分的首字母
        .join('') // 连接首字母
        .toUpperCase() // 转换为大写
        .slice(0, 2) // 最多显示两个字母
    },
    avatarStyle() {
      // 处理字符串形式的size（如'small'）
      let sizeValue = this.size
      if (typeof sizeValue === 'string') {
        if (sizeValue === 'small') sizeValue = 32
        else if (sizeValue === 'large') sizeValue = 64
        else sizeValue = 40
      }
      
      return {
        width: `${sizeValue}px`,
        height: `${sizeValue}px`,
        fontSize: `${sizeValue * 0.4}px`,
        backgroundColor: this.getAvatarColor()
      }
    }
  },
  methods: {
    // 根据用户ID或名字生成一致的背景色
    getAvatarColor() {
      const colors = [
        '#00e5ff', '#76ff03', '#ff4081', '#651fff',
        '#ff9100', '#00b0ff', '#00c853', '#ffab00'
      ]
      
      let hash = 0
      const input = this.userIdentifier || this.displayName || ''
      
      // 生成简单的哈希值
      for (let i = 0; i < input.length; i++) {
        hash = ((hash << 5) - hash) + input.charCodeAt(i)
        hash = hash & hash // 转换为32位整数
      }
      
      // 使用哈希值选择颜色
      const index = Math.abs(hash) % colors.length
      return colors[index]
    }
  }
}
</script>

<style scoped>
.user-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: var(--primary-color);
  color: var(--bg-primary);
  font-weight: 600;
  overflow: hidden;
  position: relative;
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.user-avatar:hover {
  transform: scale(1.05);
  box-shadow: var(--glow-primary);
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.online-indicator {
  position: absolute;
  bottom: 2px;
  right: 2px;
  width: 30%;
  height: 30%;
  border-radius: 50%;
  background-color: var(--secondary-color);
  border: 2px solid var(--bg-primary);
  box-shadow: 0 0 6px rgba(118, 255, 3, 0.7);
}
</style>