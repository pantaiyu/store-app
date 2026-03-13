import request from '@/utils/request.js'
import { baseURL } from '@/config/index.js'

export function getItemList(warehouseId, params = {}) {
  return request.get(`/api/warehouses/${warehouseId}/items`, { params })
}

export function getItemDetail(id) {
  return request.get(`/api/items/${id}`)
}

export function getItemLogs(id) {
  return request.get(`/api/items/${id}/logs`)
}

export function storeItem(data) {
  return request.post('/api/items/in', data)
}

export function takeOutItem(data) {
  return request.post('/api/items/out', data)
}

export function uploadFile(filePath) {
  return new Promise((resolve, reject) => {
    const token = uni.getStorageSync('token')
    uni.uploadFile({
      url: baseURL + '/api/upload',
      filePath,
      name: 'file',
      header: token ? { Authorization: 'Bearer ' + token } : {},
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          try {
            const data = JSON.parse(res.data)
            resolve(data.url || data.data?.url || res.data)
          } catch {
            resolve(res.data)
          }
        } else {
          reject(new Error(res.data || '上传失败'))
        }
      },
      fail: reject
    })
  })
}
