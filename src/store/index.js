import { createStore } from 'vuex'
import auth from './modules/auth'
import chats from './modules/chats'
import messages from './modules/messages'
import users from './modules/users'

export default createStore({
  state: {
    // 全局加载状态
    loading: false,
    // 全局错误消息
    error: null,
    // 全局成功消息
    success: null
  },
  mutations: {
    // 设置加载状态
    SET_LOADING(state, loading) {
      state.loading = loading
    },
    // 设置错误消息
    SET_ERROR(state, error) {
      state.error = error
    },
    // 设置成功消息
    SET_SUCCESS(state, success) {
      state.success = success
    },
    // 清除错误消息
    CLEAR_ERROR(state) {
      state.error = null
    },
    // 清除成功消息
    CLEAR_SUCCESS(state) {
      state.success = null
    }
  },
  actions: {
    // 异步操作时的通用加载处理
    async withLoading({ commit }, action) {
      commit('SET_LOADING', true)
      try {
        const result = await action()
        return result
      } catch (error) {
        throw error
      } finally {
        commit('SET_LOADING', false)
      }
    },
    // 显示错误消息
    showError({ commit }, message) {
      commit('SET_ERROR', message)
      // 3秒后自动清除
      setTimeout(() => {
        commit('CLEAR_ERROR')
      }, 3000)
    },
    // 显示成功消息
    showSuccess({ commit }, message) {
      commit('SET_SUCCESS', message)
      // 3秒后自动清除
      setTimeout(() => {
        commit('CLEAR_SUCCESS')
      }, 3000)
    }
  },
  getters: {
    // 获取加载状态
    isLoading: state => state.loading,
    // 获取错误消息
    error: state => state.error,
    // 获取成功消息
    success: state => state.success
  },
  modules: {
    auth,
    chats,
    messages,
    users
  }
})