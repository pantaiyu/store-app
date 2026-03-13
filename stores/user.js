import { defineStore } from 'pinia'

const TOKEN_KEY = 'token'
const USER_KEY = 'userInfo'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: uni.getStorageSync(TOKEN_KEY) || '',
    userInfo: (() => {
      try {
        const s = uni.getStorageSync(USER_KEY)
        return s ? JSON.parse(s) : null
      } catch {
        return null
      }
    })()
  }),

  getters: {
    isLoggedIn: (state) => !!state.token,
    username: (state) => state.userInfo?.username || '',
    role: (state) => state.userInfo?.role || '',
    isAdmin: (state) => state.userInfo?.role === 'admin'
  },

  actions: {
    setToken(token) {
      this.token = token
      uni.setStorageSync(TOKEN_KEY, token)
    },

    setUserInfo(info) {
      this.userInfo = info
      uni.setStorageSync(USER_KEY, JSON.stringify(info || {}))
    },

    login(payload) {
      this.setToken(payload.token)
      this.setUserInfo(payload.user)
    },

    logout() {
      this.token = ''
      this.userInfo = null
      uni.removeStorageSync(TOKEN_KEY)
      uni.removeStorageSync(USER_KEY)
      uni.reLaunch({ url: '/pages/login/login' })
    }
  }
})
