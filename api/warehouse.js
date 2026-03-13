import request from '@/utils/request.js'

export function getWarehouseList() {
  return request.get('/api/warehouses')
}

export function getWarehouseDetail(id) {
  return request.get(`/api/warehouses/${id}`)
}

export function createWarehouse(data) {
  return request.post('/api/warehouses', data)
}

export function updateWarehouse(id, data) {
  return request.put(`/api/warehouses/${id}`, data)
}

export function deleteWarehouse(id) {
  return request.delete(`/api/warehouses/${id}`)
}
