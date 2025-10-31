import enhancedApi from '../../services/api'

const state = {
  users: [],
  loading: false,
  error: null
}

const getters = {
  allUsers: state => state.users,
  getUserById: state => id => {
    return state.users.find(user => user.id === id)
  },
  isLoading: state => state.loading,
  error: state => state.error
}

const mutations = {
  SET_USERS(state, users) {
    state.users = users
  },
  SET_LOADING(state, loading) {
    state.loading = loading
  },
  SET_ERROR(state, error) {
    state.error = error
  }
}

const actions = {
  async fetchUsers({ commit }) {
    commit('SET_LOADING', true)
    commit('SET_ERROR', null)
    
    try {
      const response = await enhancedApi.users.getList()
      commit('SET_USERS', response.data)
      return response.data
    } catch (error) {
      commit('SET_ERROR', error.response?.data?.error || '获取用户列表失败')
      throw error
    } finally {
      commit('SET_LOADING', false)
    }
  },
  
  // 获取用户信息的辅助函数
  async fetchUserById({ state, dispatch }, userId) {
    // 先检查本地缓存
    const cachedUser = state.users.find(user => user.id === userId)
    if (cachedUser) {
      return cachedUser
    }
    
    // 如果没有缓存，获取所有用户（API 没有单独获取用户的接口）
    await dispatch('fetchUsers')
    return state.users.find(user => user.id === userId)
  }
}

export default {
  namespaced: true,
  state,
  getters,
  mutations,
  actions
}