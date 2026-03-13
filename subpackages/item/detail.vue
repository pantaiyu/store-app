<template>
  <view class="page">
    <view v-if="loading" class="loading-wrap">
      <u-loading-icon mode="circle" size="40" />
    </view>
    <template v-else-if="detail">
      <view class="section card">
        <view class="label">名称</view>
        <view class="value">{{ detail.name }}</view>
        <view class="label">当前库存</view>
        <view class="value">{{ detail.stock ?? detail.quantity ?? 0 }}</view>
        <view v-if="detail.description" class="label">描述</view>
        <view v-if="detail.description" class="value">{{ detail.description }}</view>
      </view>
      <view v-if="(detail.images && detail.images.length) || (detail.image)" class="section card">
        <view class="label">图片</view>
        <view class="images">
          <image
            v-for="(img, i) in imageList"
            :key="i"
            class="thumb"
            :src="img"
            mode="aspectFill"
            @click="preview(i)"
          />
        </view>
      </view>
      <view class="section card">
        <view class="row head">
          <text>操作日志</text>
          <u-button type="primary" size="mini" @click="goOut">取出</u-button>
        </view>
        <view v-if="logs.length === 0" class="empty-log">暂无记录</view>
        <view v-else class="log-list">
          <view v-for="log in logs" :key="log.id" class="log-item">
            <view class="log-type">{{ log.type === 'in' ? '存入' : '取出' }}</view>
            <view class="log-meta">数量 {{ log.quantity }} · {{ log.operatorName || log.operator?.username || '-' }} · {{ formatTime(log.createdAt) }}</view>
            <view v-if="log.remark" class="log-remark">{{ log.remark }}</view>
          </view>
        </view>
      </view>
    </template>
    <u-empty v-else mode="data" text="加载失败" />
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getItemDetail, getItemLogs } from '@/api/item.js'

const id = ref('')
const detail = ref(null)
const logs = ref([])
const loading = ref(true)

const imageList = computed(() => {
  if (!detail.value) return []
  const imgs = detail.value.images
  if (Array.isArray(imgs)) return imgs
  if (detail.value.image) return [detail.value.image]
  return []
})

function formatTime(str) {
  if (!str) return ''
  const d = new Date(str)
  return d.toLocaleString()
}

function preview(idx) {
  uni.previewImage({ urls: imageList.value, current: idx })
}

function goOut() {
  uni.navigateTo({ url: '/subpackages/item/out?id=' + id.value })
}

async function load() {
  if (!id.value) return
  loading.value = true
  try {
    const [d, l] = await Promise.all([getItemDetail(id.value), getItemLogs(id.value)])
    detail.value = d
    logs.value = Array.isArray(l) ? l : (l?.list ?? l?.data ?? [])
  } catch (e) {
    detail.value = null
  } finally {
    loading.value = false
  }
}

onLoad((q) => {
  id.value = q.id || ''
  if (id.value) load()
})
</script>

<style lang="scss" scoped>
.page {
  padding: 24rpx;
  padding-bottom: 48rpx;
}
.loading-wrap {
  padding: 80rpx 0;
  display: flex;
  justify-content: center;
}
.section {
  margin-bottom: 24rpx;
}
.card {
  background: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.05);
}
.label {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 8rpx;
}
.value {
  font-size: 30rpx;
  color: #333;
  margin-bottom: 20rpx;
}
.value:last-of-type {
  margin-bottom: 0;
}
.images {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}
.thumb {
  width: 160rpx;
  height: 160rpx;
  border-radius: 8rpx;
}
.row.head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16rpx;
}
.empty-log {
  font-size: 26rpx;
  color: #999;
  padding: 24rpx 0;
}
.log-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.log-item {
  padding: 16rpx;
  background: #f5f5f5;
  border-radius: 8rpx;
}
.log-type {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
}
.log-meta {
  font-size: 24rpx;
  color: #666;
  margin-top: 8rpx;
}
.log-remark {
  font-size: 24rpx;
  color: #999;
  margin-top: 4rpx;
}
</style>
