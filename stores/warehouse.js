import { defineStore } from 'pinia'

const CURRENT_KEY = 'currentWarehouse'

export const useWarehouseStore = defineStore('warehouse', {
  state: () => ({
    currentWarehouse: (() => {
      try {
        const s = uni.getStorageSync(CURRENT_KEY)
        return s ? JSON.parse(s) : null
      } catch {
        return null
      }
    })()
  }),

  getters: {
    currentWarehouseId: (state) => state.currentWarehouse?.id ?? null,
    currentWarehouseName: (state) => state.currentWarehouse?.name ?? ''
  },

  actions: {
    setCurrent(warehouse) {
      this.currentWarehouse = warehouse
      uni.setStorageSync(CURRENT_KEY, warehouse ? JSON.stringify(warehouse) : '')
    },

    clearCurrent() {
      this.setCurrent(null)
    }
  }
})
