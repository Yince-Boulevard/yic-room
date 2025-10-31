import enhancedApi from '../../services/api'

const state = {
  messages: {}, // 以 chatId 为键存储消息列表
  loading: false,
  error: null
}

const getters = {
  // 获取特定聊天的消息
  getMessagesByChatId: state => chatId => {
    return state.messages[chatId] || []
  },
  isLoading: state => state.loading,
  error: state => state.error
}

const mutations = {
  SET_MESSAGES(state, { chatId, messages }) {
    state.messages = {
      ...state.messages,
      [chatId]: messages
    }
  },
  ADD_MESSAGE(state, { chatId, message }) {
    if (!state.messages[chatId]) {
      state.messages[chatId] = []
    }
    state.messages[chatId].push(message)
  },
  SET_LOADING(state, loading) {
    state.loading = loading
  },
  SET_ERROR(state, error) {
    state.error = error
  }
}

const actions = {
  async fetchMessages({ commit }, { chatId, query }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    
    try {
      const response = await enhancedApi.messages.getList(chatId, query)
      commit('SET_MESSAGES', { chatId, messages: response.data })
      return response.data
    } catch (error) {
      commit('SET_ERROR', error.response?.data?.error || '获取消息失败')
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },
  
  async sendMessage({ commit, dispatch }, { chatId, messageData }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    
    try {
      const response = await enhancedApi.messages.send(chatId, messageData)
      // API 返回的是单个消息对象
      if (response.data) {
        // 先添加到store中以便立即显示
        commit('ADD_MESSAGE', { chatId, message: response.data })
        // 然后重新获取完整的消息列表以确保数据一致性
        await dispatch('fetchMessages', { chatId, query: { limit: 10 } })
      }
      return response.data
    } catch (error) {
      const errorMessage = error.response?.data?.error || '发送消息失败'
      commit('SET_ERROR', errorMessage)
      console.error('发送消息失败:', errorMessage)
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },
  
  async uploadFile({ commit }, formData) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    
    try {
      const response = await enhancedApi.messages.upload(formData)
      // 确保返回的是文件URL数组
      if (Array.isArray(response.data)) {
        console.log('上传文件成功，文件路径:', response.data)
        return response.data
      } else {
        console.warn('文件上传返回格式异常:', response.data)
        return []
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || '上传文件失败'
      commit('SET_ERROR', errorMessage)
      console.error('文件上传失败:', error)
      console.error('详细错误信息:', errorMessage)
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}