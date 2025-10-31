<template>
  <div class="app-container">
    <!-- 全局遮罩层 -->
    <div class="overlay" v-if="isLoading" />
    
    <!-- 全局加载指示器 -->
    <div class="global-loading" v-if="isLoading">
      <div class="loading-spinner"></div>
      <p>加载中...</p>
    </div>
    
    <!-- 路由视图 -->
    <router-view v-slot="{ Component }">
      <transition name="page-transition" mode="out-in">
        <component :is="Component" />
      </transition>
    </router-view>
    
    <!-- 全局错误提示 -->
    <div class="toast" v-if="showToast" :class="{ error: toastType === 'error', success: toastType === 'success' }">
      {{ toastMessage }}
    </div>
  </div>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      isLoading: false,
      showToast: false,
      toastMessage: '',
      toastType: 'info', // 'info', 'error', 'success'
      toastTimer: null
    }
  },
  mounted() {
    // 监听全局加载状态
    this.$store.subscribe((mutation) => {
      if (mutation.type === 'SET_LOADING') {
        this.isLoading = mutation.payload
      }
    })
    
    // 监听全局错误
    this.$store.subscribe((mutation) => {
      if (mutation.type === 'SET_ERROR') {
        if (mutation.payload) {
          this.showToastMessage(mutation.payload, 'error')
        }
      }
    })
    
    // 监听全局成功消息
    this.$store.subscribe((mutation) => {
      if (mutation.type === 'SET_SUCCESS') {
        if (mutation.payload) {
          this.showToastMessage(mutation.payload, 'success')
        }
      }
    })
  },
  methods: {
    showToastMessage(message, type = 'info') {
      // 清除之前的定时器
      if (this.toastTimer) {
        clearTimeout(this.toastTimer)
      }
      
      this.toastMessage = message
      this.toastType = type
      this.showToast = true
      
      // 3秒后自动隐藏
      this.toastTimer = setTimeout(() => {
        this.showToast = false
      }, 3000)
    }
  }
}
</script>

<style>
/* 导入全局样式 */
@import './assets/styles/main.css';

/* 应用容器 */
.app-container {
  min-height: 100vh;
  background-color: var(--bg-primary);
  color: var(--text-primary);
  font-family: var(--font-family);
  position: relative;
}

/* 全局遮罩层 */
.overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 998;
  backdrop-filter: blur(2px);
}

/* 全局加载指示器 */
.global-loading {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-lg);
  padding: var(--spacing-xl);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--spacing-md);
  z-index: 999;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
}

.loading-spinner {
  width: 40px;
  height: 40px;
  border: 3px solid var(--border-color);
  border-top-color: var(--primary-color);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 页面过渡动画 */
.page-transition-enter-active,
.page-transition-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.page-transition-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.page-transition-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}

/* 全局提示框 */
.toast {
  position: fixed;
  top: 20px;
  right: 20px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-md);
  padding: var(--spacing-md) var(--spacing-lg);
  color: var(--text-primary);
  font-size: var(--font-size-sm);
  z-index: 1000;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  animation: slideIn 0.3s ease;
}

.toast.error {
  background-color: var(--error-color-light);
  border-color: var(--error-color-border);
  color: var(--error-color);
}

.toast.success {
  background-color: var(--success-color-light);
  border-color: var(--success-color-border);
  color: var(--success-color);
}

@keyframes slideIn {
  from {
    transform: translateX(100%);
    opacity: 0;
  }
  to {
    transform: translateX(0);
    opacity: 1;
  }
}

/* 重置一些默认样式 */
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 0;
  font-family: var(--font-family);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

#app {
  height: 100vh;
  overflow: hidden;
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: var(--bg-tertiary);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: var(--border-color);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--text-muted);
}

/* 按钮通用样式 */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: var(--spacing-sm) var(--spacing-md);
  border: none;
  border-radius: var(--border-radius-md);
  font-size: var(--font-size-sm);
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  font-family: inherit;
}

.btn:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.btn-primary {
  background-color: var(--primary-color);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: var(--primary-hover);
  box-shadow: var(--glow-primary);
}

.btn-secondary {
  background-color: var(--bg-tertiary);
  color: var(--text-primary);
  border: 1px solid var(--border-color);
}

.btn-secondary:hover:not(:disabled) {
  background-color: var(--bg-secondary);
  border-color: var(--text-muted);
}

/* 输入框通用样式 */
.input {
  width: 100%;
  padding: var(--spacing-sm) var(--spacing-md);
  border: 1px solid var(--border-color);
  border-radius: var(--border-radius-md);
  background-color: var(--bg-tertiary);
  color: var(--text-primary);
  font-size: var(--font-size-sm);
  font-family: inherit;
  transition: all 0.2s ease;
}

.input:focus {
  outline: none;
  border-color: var(--primary-color);
  box-shadow: var(--glow-primary);
}

.input::placeholder {
  color: var(--text-muted);
}
</style>
