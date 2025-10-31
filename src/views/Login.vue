<template>
  <div class="login-container">
    <div class="login-form">
      <div class="login-header">
        <h1>登录</h1>
        <div class="login-subtitle">极客聊天系统</div>
      </div>
      
      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label for="email">邮箱</label>
          <input 
            type="email" 
            id="email" 
            v-model="formData.email" 
            class="input" 
            placeholder="请输入邮箱地址" 
            required
          />
        </div>
        
        <div class="form-group">
          <label for="password">密码</label>
          <input 
            type="password" 
            id="password" 
            v-model="formData.password" 
            class="input" 
            placeholder="请输入密码" 
            required
          />
        </div>
        
        <div v-if="error" class="error-message">
          {{ error }}
        </div>
        
        <button 
          type="submit" 
          class="btn btn-primary w-full" 
          :disabled="loading"
        >
          <span v-if="loading" class="loading"></span>
          <span v-else>登录</span>
        </button>
      </form>
      
      <div class="login-footer">
        <span>还没有账号？</span>
        <router-link to="/signup" class="signup-link">立即注册</router-link>
      </div>
      

    </div>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'

export default {
  name: 'Login',
  data() {
    return {
      formData: {
        email: '',
        password: ''
      }
    }
  },
  computed: {
    ...mapGetters('auth', ['loading', 'error'])
  },
  methods: {
    ...mapActions('auth', ['login']),
    async handleSubmit() {
      try {
        await this.login(this.formData)
        this.$router.push('/chats')
      } catch (error) {
        // 错误已在 store 中处理
      }
    }
  },
  // 页面加载时，如果已登录则跳转到聊天页面
  mounted() {
    // 清除之前可能存在的错误消息
    this.$store.commit('auth/SET_ERROR', null)
    // 如果已登录则跳转到聊天页面
    if (this.$store.getters['auth/isAuthenticated']) {
      this.$router.push('/chats')
    }
  }
}
</script>

<style scoped>
.login-container {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-secondary) 100%);
  position: relative;
  overflow: hidden;
}

/* 背景装饰元素 */
.login-container::before {
  content: '';
  position: absolute;
  top: -10%;
  right: -10%;
  width: 50%;
  height: 150%;
  background: radial-gradient(circle, rgba(0, 229, 255, 0.1) 0%, rgba(0, 0, 0, 0) 70%);
  animation: pulse 8s ease-in-out infinite;
}

.login-container::after {
  content: '';
  position: absolute;
  bottom: -10%;
  left: -10%;
  width: 50%;
  height: 150%;
  background: radial-gradient(circle, rgba(118, 255, 3, 0.1) 0%, rgba(0, 0, 0, 0) 70%);
  animation: pulse 10s ease-in-out infinite reverse;
}

.login-form {
  background-color: var(--bg-secondary);
  border-radius: var(--border-radius);
  padding: var(--spacing-xl);
  width: 100%;
  max-width: 400px;
  box-shadow: 0 10px 30px var(--shadow-color), 0 0 30px rgba(0, 229, 255, 0.1);
  border: 1px solid var(--border-color);
  position: relative;
  z-index: 1;
  backdrop-filter: blur(10px);
}

.login-header {
  text-align: center;
  margin-bottom: var(--spacing-xl);
}

.login-header h1 {
  color: var(--primary-color);
  font-size: var(--font-size-xl);
  margin-bottom: var(--spacing-xs);
  text-shadow: 0 0 10px rgba(0, 229, 255, 0.3);
}

.login-subtitle {
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
}

.form-group {
  margin-bottom: var(--spacing-md);
}

.form-group label {
  display: block;
  margin-bottom: var(--spacing-xs);
  color: var(--text-primary);
  font-size: var(--font-size-sm);
  font-weight: 500;
}

.error-message {
  background-color: rgba(255, 64, 129, 0.1);
  color: var(--accent-color);
  padding: var(--spacing-sm) var(--spacing-md);
  border-radius: var(--border-radius);
  margin-bottom: var(--spacing-md);
  font-size: var(--font-size-sm);
  border-left: 3px solid var(--accent-color);
}

.login-footer {
  text-align: center;
  margin-top: var(--spacing-lg);
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
}

.signup-link {
  color: var(--primary-color);
  text-decoration: none;
  font-weight: 600;
  margin-left: 4px;
  transition: all 0.2s ease;
}

.signup-link:hover {
  text-shadow: 0 0 10px rgba(0, 229, 255, 0.5);
}


/* 响应式设计 */
@media (max-width: 768px) {
  .login-form {
    padding: var(--spacing-lg);
    margin: var(--spacing-md);
  }
  
  .login-header h1 {
    font-size: var(--font-size-lg);
  }
}
</style>