import request from '@/utils/request.js'

export function login(data) {
  return request.post('/api/auth/login', data)
}

export function changePassword(data) {
  return request.put('/api/user/password', data)
}

export function getUserInfo() {
  return request.get('/api/user/me')
}
