<template>
  <view class="page">
    <view class="toolbar">
      <u-button v-if="userStore.isAdmin" type="primary" size="small" @click="goCreate">创建仓库</u-button>
    </view>
    <view v-if="loading" class="loading-wrap">
      <u-loading-icon mode="circle" size="40" />
    </view>
    <view v-else-if="list.length === 0" class="empty">
      <u-empty mode="data" text="暂无仓库" />
    </view>
    <view v-else class="card-list">
      <view
        v-for="item in list"
        :key="item.id"
        class="card"
        @click="enterWarehouse(item)"
      >
        <view class="card-body">
          <text class="card-title">{{ item.name }}</text>
          <text class="card-desc" v-if="item.description">{{ item.description }}</text>
          <text class="card-time">{{ formatTime(item.createdAt) }}</text>
        </view>
        <view v-if="userStore.isAdmin" class="card-actions" @click.stop>
          <u-button type="primary" size="mini" plain @click="goEdit(item)">编辑</u-button>
          <u-button type="error" size="mini" plain @click="onDelete(item)">删除</u-button>
        </view>
      </view>
    </view>
    <view class="tabbar">
      <view class="tabbar-item" @click="uni.reLaunch({ url: '/pages/warehouse/list' })">
        <text class="tabbar-text">仓库</text>
      </view>
      <view class="tabbar-item" @click="uni.navigateTo({ url: '/pages/log/list' })">
        <text class="tabbar-text">日志</text>
      </view>
      <view class="tabbar-item" @click="uni.navigateTo({ url: '/pages/profile/index' })">
        <text class="tabbar-text">我的</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/user.js'
import { useWarehouseStore } from '@/stores/warehouse.js'
import { getWarehouseList, deleteWarehouse } from '@/api/warehouse.js'

const userStore = useUserStore()
const warehouseStore = useWarehouseStore()
const list = ref([])
const loading = ref(true)

function formatTime(str) {
  if (!str) return ''
  const d = new Date(str)
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

function goCreate() {
  uni.navigateTo({ url: '/subpackages/warehouse/create' })
}

function goEdit(item) {
  uni.navigateTo({ url: '/subpackages/warehouse/edit?id=' + item.id })
}

function enterWarehouse(item) {
  warehouseStore.setCurrent(item)
  uni.navigateTo({ url: '/subpackages/item/list?warehouseId=' + item.id })
}

function onDelete(item) {
  uni.showModal({
    title: '确认删除',
    content: '确定删除仓库「' + item.name + '」吗？',
    success: async (res) => {
      if (!res.confirm) return
      try {
        await deleteWarehouse(item.id)
        uni.showToast({ title: '删除成功' })
        fetchList()
      } catch (e) {}
    }
  })
}

async function fetchList() {
  loading.value = true
  try {
    const res = await getWarehouseList()
    list.value = Array.isArray(res) ? res : (res.list || res.data || [])
  } catch (e) {
    list.value = []
  } finally {
    loading.value = false
  }
}

onMounted(fetchList)
</script>

<style lang="scss" scoped>
.page {
  min-height: 100vh;
  padding: 24rpx;
  padding-bottom: 120rpx;
}
.toolbar {
  margin-bottom: 24rpx;
}
.loading-wrap, .empty {
  padding: 80rpx 0;
  display: flex;
  justify-content: center;
}
.card-list {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}
.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 28rpx;
  box-shadow: 0 2rpx 12rpx rgba(0,0,0,0.06);
}
.card-body {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
}
.card-title {
  font-size: 34rpx;
  font-weight: 600;
  color: #333;
}
.card-desc {
  font-size: 26rpx;
  color: #666;
}
.card-time {
  font-size: 24rpx;
  color: #999;
}
.card-actions {
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid #eee;
  display: flex;
  gap: 16rpx;
}
.tabbar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 100rpx;
  background: #fff;
  border-top: 1rpx solid #eee;
  display: flex;
  align-items: center;
  justify-content: space-around;
}
.tabbar-item {
  flex: 1;
  text-align: center;
}
.tabbar-text {
  font-size: 28rpx;
  color: #333;
}
</style>
