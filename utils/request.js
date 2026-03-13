import Request from '@/uni_modules/uview-plus/libs/luch-request/index.js'
import { baseURL } from '@/config/index.js'

const request = new Request({
  baseURL,
  header: {
    'Content-Type': 'application/json'
  },
  timeout: 60000
})

// 请求拦截：自动附加 token
request.interceptors.request.use(
  (config) => {
    const token = uni.getStorageSync('token')
    if (token) {
      config.header = config.header || {}
      config.header['Authorization'] = 'Bearer ' + token
    }
    return config
  },
  (err) => Promise.reject(err)
)

// 响应拦截：统一处理 401、错误提示
request.interceptors.response.use(
  (response) => {
    const { data, statusCode } = response
    if (statusCode >= 200 && statusCode < 300) {
      return data
    }
    const msg = (data && data.message) || data?.msg || '请求失败'
    uni.showToast({ title: msg, icon: 'none' })
    return Promise.reject(response)
  },
  (err) => {
    const res = err.config?.response || err
    const statusCode = res.statusCode
    const data = res.data || {}
    const msg = data.message || data.msg || (statusCode === 401 ? '请重新登录' : '网络错误')

    if (statusCode === 401) {
      uni.removeStorageSync('token')
      uni.removeStorageSync('userInfo')
      uni.reLaunch({ url: '/pages/login/login' })
    } else {
      uni.showToast({ title: msg, icon: 'none' })
    }
    return Promise.reject(err)
  }
)

export default request
