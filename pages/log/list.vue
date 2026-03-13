<template>
  <view class="page">
    <view class="filters">
      <view class="filter-row">
        <picker :value="typeIndex" :range="typeOptions" range-key="label" @change="onTypeChange">
          <view class="filter-item">{{ typeOptions[typeIndex].label }}</view>
        </picker>
        <picker :value="warehouseIndex" :range="warehouseOptions" range-key="name" @change="onWarehouseChange">
          <view class="filter-item">{{ (warehouseOptions[warehouseIndex] || {}).name || '全部仓库' }}</view>
        </picker>
      </view>
    </view>
    <scroll-view scroll-y class="scroll" @scrolltolower="loadMore" :lower-threshold="80">
      <view v-if="loading && list.length === 0" class="loading-wrap">
        <u-loading-icon mode="circle" size="40" />
      </view>
      <view v-else-if="list.length === 0" class="empty">
        <u-empty mode="data" text="暂无日志" />
      </view>
      <view v-else class="list">
        <view v-for="item in list" :key="item.id" class="log-card">
          <view class="log-head">
            <text class="log-type" :class="item.type === 'in' ? 'type-in' : 'type-out'">
              {{ item.type === 'in' ? '存入' : '取出' }}
            </text>
            <text class="log-time">{{ formatTime(item.createdAt) }}</text>
          </view>
          <view class="log-body">
            <view class="row">
              <text class="label">仓库</text>
              <text class="value">{{ item.warehouseName || item.warehouse?.name || '-' }}</text>
            </view>
            <view class="row">
              <text class="label">物品</text>
              <text class="value">{{ item.itemName || item.item?.name || '-' }}</text>
            </view>
            <view class="row">
              <text class="label">数量</text>
              <text class="value">{{ item.quantity }}</text>
            </view>
            <view class="row">
              <text class="label">操作人</text>
              <text class="value">{{ item.operatorName || item.operator?.username || '-' }}</text>
            </view>
            <view v-if="item.remark" class="row">
              <text class="label">备注</text>
              <text class="value">{{ item.remark }}</text>
            </view>
          </view>
        </view>
      </view>
      <view v-if="loadingMore" class="load-more">
        <u-loading-icon mode="circle" size="32" />
      </view>
      <view v-if="!hasMore && list.length > 0" class="no-more">没有更多了</view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getLogList } from '@/api/log.js'
import { getWarehouseList } from '@/api/warehouse.js'

const typeOptions = [
  { value: '', label: '全部类型' },
  { value: 'in', label: '存入' },
  { value: 'out', label: '取出' }
]
const typeIndex = ref(0)
const warehouseOptions = ref([{ id: '', name: '全部仓库' }])
const warehouseIndex = ref(0)
const list = ref([])
const page = ref(1)
const pageSize = 20
const loading = ref(true)
const loadingMore = ref(false)
const hasMore = ref(true)

function onTypeChange(e) {
  typeIndex.value = Number(e.detail.value)
  page.value = 1
  list.value = []
  hasMore.value = true
  fetchList()
}

function onWarehouseChange(e) {
  warehouseIndex.value = Number(e.detail.value)
  page.value = 1
  list.value = []
  hasMore.value = true
  fetchList()
}

function formatTime(str) {
  if (!str) return ''
  const d = new Date(str)
  return d.toLocaleString()
}

async function fetchList(isMore = false) {
  if (isMore && (!hasMore.value || loadingMore.value)) return
  if (isMore) loadingMore.value = true
  else loading.value = true
  try {
    const type = typeOptions[typeIndex.value].value
    const wh = warehouseOptions.value[warehouseIndex.value]
    const warehouseId = wh?.id || ''
    const res = await getLogList({
      page: page.value,
      pageSize,
      type: type || undefined,
      warehouseId: warehouseId || undefined
    })
    const rows = res.list ?? res.data ?? (Array.isArray(res) ? res : [])
    if (page.value === 1) list.value = rows
    else list.value = list.value.concat(rows)
    hasMore.value = rows.length >= pageSize
    if (rows.length >= pageSize) page.value++
  } catch (e) {
    if (!isMore) list.value = []
  } finally {
    loading.value = false
    loadingMore.value = false
  }
}

function loadMore() {
  if (hasMore.value && !loading.value && !loadingMore.value) fetchList(true)
}

async function loadWarehouses() {
  try {
    const res = await getWarehouseList()
    const arr = Array.isArray(res) ? res : (res.list || res.data || [])
    warehouseOptions.value = [{ id: '', name: '全部仓库' }, ...arr]
  } catch (e) {}
}

onMounted(() => {
  loadWarehouses().then(() => fetchList())
})
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.filters {
  padding: 16rpx 24rpx;
  background: #fff;
  border-bottom: 1rpx solid #eee;
}
.filter-row {
  display: flex;
  gap: 24rpx;
}
.filter-item {
  padding: 16rpx 24rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
  font-size: 26rpx;
  color: #333;
}
.scroll {
  flex: 1;
  height: 0;
}
.loading-wrap, .empty {
  padding: 80rpx 0;
  display: flex;
  justify-content: center;
}
.list {
  padding: 24rpx;
  padding-bottom: 48rpx;
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}
.log-card {
  background: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.05);
}
.log-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
  padding-bottom: 12rpx;
  border-bottom: 1rpx solid #eee;
}
.log-type {
  font-size: 28rpx;
  font-weight: 600;
}
.type-in { color: #19be6b; }
.type-out { color: #ff9900; }
.log-time {
  font-size: 24rpx;
  color: #999;
}
.log-body .row {
  display: flex;
  margin-top: 12rpx;
  font-size: 26rpx;
}
.log-body .label {
  width: 120rpx;
  color: #999;
}
.log-body .value {
  flex: 1;
  color: #333;
}
.load-more, .no-more {
  text-align: center;
  padding: 24rpx;
  font-size: 24rpx;
  color: #999;
}
</style>
