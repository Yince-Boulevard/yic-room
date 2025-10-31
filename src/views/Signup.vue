<template>
  <div class="signup-container">
    <div class="signup-form">
      <div class="signup-header">
        <h1>注册</h1>
        <div class="signup-subtitle">创建您的极客聊天账号</div>
      </div>
      
      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label for="domain_name">域名 <span class="required">*</span></label>
          <input 
            type="text" 
            id="domain_name" 
            v-model="formData.domain_name" 
            class="input" 
            :class="{ 'input-error': !isDomainValid && touched.domain_name }"
            placeholder="请输入您的域名" 
            @blur="touched.domain_name = true"
            required
          />
          <span v-if="!isDomainValid && touched.domain_name" class="error-text">请输入有效的域名</span>
        </div>
        
        <div class="form-group">
          <label for="fullname">姓名 <span class="required">*</span></label>
          <input 
            type="text" 
            id="fullname" 
            v-model="formData.fullname" 
            class="input" 
            :class="{ 'input-error': !isFullnameValid && touched.fullname }"
            placeholder="请输入您的姓名" 
            @blur="touched.fullname = true"
            required
          />
          <span v-if="!isFullnameValid && touched.fullname" class="error-text">姓名不能为空</span>
        </div>
        
        <div class="form-group">
          <label for="email">邮箱 <span class="required">*</span></label>
          <input 
            type="email" 
            id="email" 
            v-model="formData.email" 
            class="input" 
            :class="{ 'input-error': !isEmailValid && touched.email }"
            placeholder="请输入邮箱地址" 
            @blur="touched.email = true"
            required
          />
          <span v-if="!isEmailValid && touched.email" class="error-text">请输入有效的邮箱地址</span>
        </div>
        
        <div class="form-group">
          <label for="password">密码 <span class="required">*</span></label>
          <div class="password-input-container">
            <input 
              :type="showPassword ? 'text' : 'password'" 
              id="password" 
              v-model="formData.password" 
              class="input password-input" 
              :class="{ 'input-error': !isPasswordValid && touched.password }"
              placeholder="请输入密码" 
              @blur="touched.password = true"
              required
            />
            <button 
              type="button" 
              class="password-toggle" 
              @click="togglePasswordVisibility"
              aria-label="切换密码可见性"
            >
              {{ showPassword ? '隐藏' : '显示' }}
            </button>
          </div>
          <span v-if="!isPasswordValid && touched.password" class="error-text">密码长度不能少于6位</span>
        </div>
        
        <div v-if="error" class="error-message">
          {{ error }}
        </div>
        
        <button 
          type="submit" 
          class="btn btn-primary w-full" 
          :disabled="loading || !isFormValid"
        >
          <span v-if="loading" class="loading"></span>
          <span v-else>注册</span>
        </button>
      </form>
      
      <div class="signup-footer">
        <span>已有账号？</span>
        <router-link to="/login" class="login-link">立即登录</router-link>
      </div>
    </div>
  </div>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'

export default {
  name: 'Signup',
  data() {
    return {
      formData: {
        fullname: '',
        email: '',
        domain_name: '',
        password: ''
      },
      showPassword: false,
      touched: {
        fullname: false,
        email: false,
        domain_name: false,
        password: false
      }
    }
  },
  computed: {
      ...mapGetters('auth', ['loading', 'error']),
      
      // 表单验证规则
      isEmailValid() {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(this.formData.email) || !this.formData.email;
      },
      
      isPasswordValid() {
        return this.formData.password.length >= 6 || !this.formData.password;
      },
      
      isFullnameValid() {
        return this.formData.fullname.trim().length > 0 || !this.formData.fullname;
      },
      
      isDomainValid() {
        return this.formData.domain_name.trim().length > 0 || !this.formData.domain_name;
      },
      
      isFormValid() {
        return this.isEmailValid && 
               this.isPasswordValid && 
               this.isFullnameValid && 
               this.isDomainValid &&
               this.formData.email &&
               this.formData.password &&
               this.formData.fullname &&
               this.formData.domain_name;
      }
    },
    methods: {
      togglePasswordVisibility() {
        this.showPassword = !this.showPassword;
      },
  mounted() {
    // 清除之前可能存在的错误消息
    this.$store.commit('auth/SET_ERROR', null)
    // 如果已登录则跳转到聊天页面
    if (this.$store.getters['auth/isAuthenticated']) {
      this.$router.push('/chats')
    }
  },
    ...mapActions('auth', ['signup']),
    async handleSubmit() {
      // 标记所有字段为已触摸
      Object.keys(this.touched).forEach(key => {
        this.touched[key] = true;
      });
      
      // 如果表单无效，不提交
      if (!this.isFormValid) {
        return;
      }
      
      try {
        await this.signup(this.formData)
        // 注册成功，显示成功消息并跳转到聊天页面
        console.log('注册成功！')
        this.$router.push('/chats')
      } catch (error) {
        // 错误已在 store 中处理，这里可以添加额外的UI反馈
        console.error('注册失败:', error)
      }
    }
  }
}
</script>

<style scoped>
.signup-container {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--bg-primary) 0%, var(--bg-secondary) 100%);
  position: relative;
  overflow: hidden;
}

/* 背景装饰元素 */
.signup-container::before {
  content: '';
  position: absolute;
  top: -10%;
  left: -10%;
  width: 50%;
  height: 150%;
  background: radial-gradient(circle, rgba(118, 255, 3, 0.1) 0%, rgba(0, 0, 0, 0) 70%);
  animation: pulse 8s ease-in-out infinite;
}

.signup-container::after {
  content: '';
  position: absolute;
  bottom: -10%;
  right: -10%;
  width: 50%;
  height: 150%;
  background: radial-gradient(circle, rgba(0, 229, 255, 0.1) 0%, rgba(0, 0, 0, 0) 70%);
  animation: pulse 10s ease-in-out infinite reverse;
}

.signup-form {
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

.signup-header {
  text-align: center;
  margin-bottom: var(--spacing-xl);
}

.signup-header h1 {
  color: var(--secondary-color);
  font-size: var(--font-size-xl);
  margin-bottom: var(--spacing-xs);
  text-shadow: 0 0 10px rgba(118, 255, 3, 0.3);
}

.signup-subtitle {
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

.required {
  color: var(--error-color);
}

.password-input-container {
  position: relative;
  display: flex;
  align-items: center;
}

.password-input {
  padding-right: 70px; /* 为右侧按钮留出空间 */
  width: 100%;
}

.password-toggle {
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  color: var(--secondary-color);
  font-size: var(--font-size-sm);
  cursor: pointer;
  padding: 4px 8px;
  border-radius: var(--border-radius-sm);
  transition: all 0.2s ease;
}

.password-toggle:hover {
  background-color: rgba(118, 255, 3, 0.1);
}

.input-error {
  border-color: var(--error-color) !important;
  background-color: rgba(255, 64, 129, 0.05);
}

.error-text {
  display: block;
  margin-top: 4px;
  color: var(--error-color);
  font-size: var(--font-size-xs);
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

.signup-footer {
  text-align: center;
  margin-top: var(--spacing-lg);
  color: var(--text-secondary);
  font-size: var(--font-size-sm);
}

.login-link {
  color: var(--secondary-color);
  text-decoration: none;
  font-weight: 600;
  margin-left: 4px;
  transition: all 0.2s ease;
}

.login-link:hover {
  text-shadow: 0 0 10px rgba(118, 255, 3, 0.5);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .signup-form {
    padding: var(--spacing-lg);
    margin: var(--spacing-md);
  }
  
  .signup-header h1 {
    font-size: var(--font-size-lg);
  }
}
</style>