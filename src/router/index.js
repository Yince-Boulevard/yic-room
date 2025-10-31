import { createRouter, createWebHistory } from 'vue-router'
import store from '../store'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/ChatLayout.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/chats',
    name: 'Chats',
    component: () => import('../views/ChatLayout.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/chats/:id',
    name: 'ChatWithId',
    component: () => import('../views/ChatLayout.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/users',
    name: 'Users',
    component: () => import('../views/ChatLayout.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/signup',
    name: 'Signup',
    component: () => import('../views/Signup.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/NotFound.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 路由守卫
router.beforeEach((to, from, next) => {
  const isAuthenticated = store.state.auth?.token || false
  const requiresAuth = to.meta.requiresAuth === true
  
  // 当切换到登录或注册页面时，清除auth模块的错误状态
  if (to.name === 'Login' || to.name === 'Signup') {
    store.commit('auth/SET_ERROR', null)
  }
  
  if (requiresAuth && !isAuthenticated) {
    // 需要认证但未登录，重定向到登录页
    next({ name: 'Login' })
  } else if ((to.name === 'Login' || to.name === 'Signup') && isAuthenticated) {
    // 已登录状态下访问登录或注册页，重定向到首页
    next({ name: 'ChatsList' })
  } else if (to.path === '/' && !isAuthenticated) {
    // 未登录状态下访问根路径，重定向到登录页
    next({ name: 'Login' })
  } else {
    next()
  }
})

export default router