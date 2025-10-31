import enhancedApi from '../../services/api'
import { jwtDecode } from 'jwt-decode'
import axios from 'axios'

const state = {
  token: localStorage.getItem('token') || null,
  user: null,
  loading: false,
  error: null
}

const getters = {
  isAuthenticated: state => !!state.token,
  currentUser: state => state.user,
  isLoading: state => state.loading,
  loading: state => state.loading, // 作为 isLoading 的别名，保持兼容性
  error: state => state.error
}

const mutations = {
  SET_TOKEN(state, token) {
    state.token = token
  },
  SET_USER(state, user) {
    state.user = user
  },
  SET_LOADING(state, loading) {
    state.loading = loading
  },
  SET_ERROR(state, error) {
    state.error = error
  },
  LOGOUT(state) {
    state.token = null
    state.user = null
  }
}

const actions = {
  async login({ commit }, credentials) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    
    try {
      const response = await enhancedApi.auth.login(credentials)
      const { token } = response.data
      
      localStorage.setItem('token', token)
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      // 解码 JWT 获取用户信息
      const user = jwtDecode(token)
      commit('SET_TOKEN', token)
      commit('SET_USER', user)
      
      return response
    } catch (error) {
      commit('SET_ERROR', error.response?.data?.error || '登录失败')
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },
  
  async signup({ commit }, userData) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    
    try {
      // 验证输入数据
      if (!userData.domain_name || !userData.fullname || !userData.email || !userData.password) {
        throw new Error('请填写所有必填字段')
      }
      
      // 邮箱格式验证
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(userData.email)) {
        throw new Error('请输入有效的邮箱地址')
      }
      
      // 密码长度验证
      if (userData.password.length < 6) {
        throw new Error('密码长度不能少于6位')
      }
      
      const response = await enhancedApi.auth.signup(userData)
      
      // 检查响应状态是否为201 Created
      if (response.status !== 201) {
        throw new Error(`注册失败，状态码: ${response.status}`)
      }
      
      const { token } = response.data
      
      // 验证token是否存在
      if (!token) {
        throw new Error('注册成功但未返回token')
      }
      
      // 保存token
      localStorage.setItem('token', token)
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      
      // 解码JWT获取用户信息
      try {
        const user = jwtDecode(token)
        commit('SET_TOKEN', token)
        commit('SET_USER', user)
      } catch (decodeError) {
        console.error('JWT解码失败:', decodeError)
        // 即使解码失败，token仍保存，用户可以继续使用
        commit('SET_TOKEN', token)
      }
      
      return response
    } catch (error) {
      // 更详细的错误处理
      let errorMessage = '注册失败'
      if (error.response) {
        // 服务器返回的错误
        errorMessage = error.response.data?.error || 
                      error.response.data?.message || 
                      `服务器错误: ${error.response.status}`
      } else if (error.request) {
        // 网络错误
        errorMessage = '网络连接失败，请检查您的网络设置'
      } else {
        // 客户端验证错误或其他错误
        errorMessage = error.message || '未知错误'
      }
      
      commit('SET_ERROR', errorMessage)
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },
  
  async logout({ commit }) {
    try {
      await enhancedApi.auth.logout()
    } catch (error) {
      console.error('登出失败:', error)
    } finally {
      localStorage.removeItem('token')
      delete axios.defaults.headers.common['Authorization']
      commit('LOGOUT')
    }
  },
  
  checkAuth({ commit }) {
    const token = localStorage.getItem('token')
    if (token) {
      try {
        const user = jwtDecode(token)
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
        commit('SET_TOKEN', token)
        commit('SET_USER', user)
        return true
      } catch (error) {
        localStorage.removeItem('token')
        delete axios.defaults.headers.common['Authorization']
        commit('LOGOUT')
        return false
      }
    }
    return false
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}