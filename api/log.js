import request from '@/utils/request.js'

export function getLogList(params = {}) {
  return request.get('/api/logs', { params })
}
