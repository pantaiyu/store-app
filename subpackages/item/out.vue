<template>
  <view class="page">
    <view v-if="loading" class="loading-wrap">
      <u-loading-icon mode="circle" size="40" />
    </view>
    <template v-else-if="detail">
      <view class="info card">
        <view class="row">
          <text class="label">物品</text>
          <text class="value">{{ detail.name }}</text>
        </view>
        <view class="row">
          <text class="label">当前库存</text>
          <text class="value highlight">{{ detail.stock ?? detail.quantity ?? 0 }}</text>
        </view>
      </view>
      <u-form ref="formRef" :model="form" :rules="rules" labelPosition="top" class="form">
        <u-form-item label="取出数量" prop="quantity" required>
          <u-input v-model.number="form.quantity" type="digit" placeholder="请输入数量" />
        </u-form-item>
        <u-form-item label="备注" prop="remark">
          <u-textarea v-model="form.remark" placeholder="选填" />
        </u-form-item>
        <u-button type="primary" :loading="submitting" @click="onSubmit">确认取出</u-button>
      </u-form>
    </template>
    <u-empty v-else mode="data" text="加载失败" />
  </view>
</template>

<script setup>
import { ref, reactive, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getItemDetail } from '@/api/item.js'
import { takeOutItem } from '@/api/item.js'

const id = ref('')
const detail = ref(null)
const loading = ref(true)
const submitting = ref(false)
const formRef = ref(null)

const form = reactive({
  quantity: 1,
  remark: ''
})

const rules = {
  quantity: [
    { required: true, message: '请输入数量', trigger: ['blur', 'change'] },
    { type: 'number', min: 1, message: '数量至少为 1', trigger: 'blur' }
  ]
}

const maxStock = () => Number(detail.value?.stock ?? detail.value?.quantity ?? 0)

watch(
  () => form.quantity,
  (v) => {
    const max = maxStock()
    if (max > 0 && Number(v) > max) {
      form.quantity = max
    }
  }
)

async function load() {
  if (!id.value) return
  loading.value = true
  try {
    detail.value = await getItemDetail(id.value)
    form.quantity = 1
  } catch (e) {
    detail.value = null
  } finally {
    loading.value = false
  }
}

async function onSubmit() {
  try {
    await formRef.value.validate()
  } catch (e) {
    return
  }
  const qty = Number(form.quantity) || 1
  if (qty > maxStock()) {
    uni.showToast({ title: '超出当前库存', icon: 'none' })
    return
  }
  submitting.value = true
  try {
    await takeOutItem({
      itemId: id.value,
      quantity: qty,
      remark: form.remark || undefined
    })
    uni.showToast({ title: '取出成功' })
    setTimeout(() => uni.navigateBack(), 1500)
  } catch (e) {
  } finally {
    submitting.value = false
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
}
.loading-wrap {
  padding: 80rpx 0;
  display: flex;
  justify-content: center;
}
.info.card {
  background: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.05);
}
.row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12rpx 0;
}
.label {
  font-size: 28rpx;
  color: #666;
}
.value {
  font-size: 28rpx;
  color: #333;
}
.value.highlight {
  font-weight: 600;
  color: #2979ff;
}
.form {
  margin-top: 24rpx;
}
</style>
