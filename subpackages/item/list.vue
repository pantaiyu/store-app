<template>
  <view class="page">
    <view class="search-bar">
      <u-search v-model="keyword" placeholder="按名称搜索" @search="onSearch" @clear="onSearch" />
    </view>
    <view class="toolbar">
      <u-button type="primary" size="small" @click="goIn">存入物品</u-button>
    </view>
    <scroll-view
      scroll-y
      class="scroll"
      @scrolltolower="loadMore"
      :lower-threshold="80"
    >
      <view v-if="loading && list.length === 0" class="loading-wrap">
        <u-loading-icon mode="circle" size="40" />
      </view>
      <view v-else-if="list.length === 0" class="empty">
        <u-empty mode="data" text="暂无物品" />
      </view>
      <view v-else class="list">
        <view
          v-for="item in list"
          :key="item.id"
          class="item-card"
          @click="goDetail(item)"
        >
          <view class="item-name">{{ item.name }}</view>
          <view class="item-meta">库存：{{ item.stock ?? item.quantity ?? 0 }}</view>
          <view v-if="item.description" class="item-desc">{{ item.description }}</view>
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
import { onLoad } from '@dcloudio/uni-app'
import { useWarehouseStore } from '@/stores/warehouse.js'
import { getItemList } from '@/api/item.js'

const warehouseStore = useWarehouseStore()
const warehouseId = ref('')
const list = ref([])
const keyword = ref('')
const page = ref(1)
const pageSize = 20
const total = ref(0)
const loading = ref(true)
const loadingMore = ref(false)
const hasMore = ref(true)

let searchTimer = null
function onSearch() {
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    page.value = 1
    list.value = []
    hasMore.value = true
    fetchList()
  }, 300)
}

async function fetchList(isMore = false) {
  if (!warehouseId.value) return
  if (isMore) {
    if (!hasMore.value || loadingMore.value) return
    loadingMore.value = true
  } else {
    loading.value = true
  }
  try {
    const res = await getItemList(warehouseId.value, {
      page: page.value,
      pageSize,
      keyword: keyword.value || undefined
    })
    const rows = res.list ?? res.data ?? (Array.isArray(res) ? res : [])
    total.value = res.total ?? rows.length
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
  if (hasMore.value && !loading.value && !loadingMore.value) {
    fetchList(true)
  }
}

function goDetail(item) {
  uni.navigateTo({ url: '/subpackages/item/detail?id=' + item.id })
}

function goIn() {
  uni.navigateTo({ url: '/subpackages/item/in?warehouseId=' + warehouseId.value })
}

onLoad((q) => {
  warehouseId.value = q.warehouseId || warehouseStore.currentWarehouseId || ''
  if (!warehouseId.value) {
    uni.showToast({ title: '请先选择仓库', icon: 'none' })
    setTimeout(() => uni.navigateBack(), 1500)
    return
  }
  fetchList()
})
</script>

<style lang="scss" scoped>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.search-bar {
  padding: 16rpx 24rpx;
  background: #fff;
}
.toolbar {
  padding: 0 24rpx 16rpx;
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
  padding: 0 24rpx 24rpx;
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}
.item-card {
  background: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.05);
}
.item-name {
  font-size: 32rpx;
  font-weight: 600;
  color: #333;
}
.item-meta {
  font-size: 26rpx;
  color: #666;
  margin-top: 8rpx;
}
.item-desc {
  font-size: 24rpx;
  color: #999;
  margin-top: 8rpx;
}
.load-more, .no-more {
  text-align: center;
  padding: 24rpx;
  font-size: 24rpx;
  color: #999;
}
</style>
