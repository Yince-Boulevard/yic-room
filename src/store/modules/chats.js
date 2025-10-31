import enhancedApi from '../../services/api'

const state = {
  chats: [],
  currentChat: null,
  loading: false,
  error: null
}

const getters = {
  allChats: state => state.chats,
  currentChat: state => state.currentChat,
  isLoading: state => state.loading,
  error: state => state.error,
  // 获取特定类型的聊天
  getChatsByType: state => type => {
    return state.chats.filter(chat => chat.type === type)
  },
  // 根据ID获取聊天
  getChatById: state => id => {
    return state.chats.find(chat => chat.id === id)
  }
}

const mutations = {
  SET_CHATS(state, chats) {
    state.chats = chats
  },
  ADD_CHAT(state, chat) {
    state.chats.unshift(chat)
  },
  SET_CURRENT_CHAT(state, chat) {
    state.currentChat = chat
  },
  UPDATE_CHAT(state, updatedChat) {
    const index = state.chats.findIndex(chat => chat.id === updatedChat.id)
    if (index !== -1) {
      state.chats.splice(index, 1, updatedChat)
    }
    if (state.currentChat && state.currentChat.id === updatedChat.id) {
      state.currentChat = updatedChat
    }
  },
  DELETE_CHAT(state, chatId) {
    state.chats = state.chats.filter(chat => chat.id !== chatId)
    if (state.currentChat && state.currentChat.id === chatId) {
      state.currentChat = null
    }
  },
  SET_LOADING(state, loading) {
    state.loading = loading
  },
  SET_ERROR(state, error) {
    state.error = error
  }
}

const actions = {
  async fetchChats({ commit }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    
    try {
      const response = await enhancedApi.chats.getList()
      commit('SET_CHATS', response.data)
      return response.data
    } catch (error) {
      commit('SET_ERROR', error.response?.data?.error || '获取聊天列表失败')
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },
  
  async fetchChat({ commit }, chatId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    
    try {
      const response = await enhancedApi.chats.getById(chatId)
      commit('SET_CURRENT_CHAT', response.data)
      // 同时更新聊天列表中的数据
      commit('UPDATE_CHAT', response.data)
      return response.data
    } catch (error) {
      commit('SET_ERROR', error.response?.data?.error || '获取聊天详情失败')
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },
  
  async createChat({ commit }, chatData) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    
    try {
      const response = await enhancedApi.chats.create(chatData)
      commit('ADD_CHAT', response.data)
      return response.data
    } catch (error) {
      commit('SET_ERROR', error.response?.data?.error || '创建聊天失败')
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },
  
  async updateChat({ commit }, { chatId, chatData }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    
    try {
      const response = await enhancedApi.chats.update(chatId, chatData)
      commit('UPDATE_CHAT', response.data)
      return response.data
    } catch (error) {
      commit('SET_ERROR', error.response?.data?.error || '更新聊天失败')
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },
  
  async deleteChat({ commit }, chatId) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    
    try {
      await enhancedApi.chats.delete(chatId)
      commit('DELETE_CHAT', chatId)
      return true
    } catch (error) {
      commit('SET_ERROR', error.response?.data?.error || '删除聊天失败')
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