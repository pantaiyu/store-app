<template>
  <view class="page">
    <u-form ref="formRef" :model="form" :rules="rules" labelPosition="top" class="form">
      <u-form-item label="仓库名称" prop="name" required>
        <u-input v-model="form.name" placeholder="请输入仓库名称" clearable />
      </u-form-item>
      <u-form-item label="描述" prop="description">
        <u-textarea v-model="form.description" placeholder="选填" />
      </u-form-item>
      <u-button type="primary" :loading="loading" @click="onSubmit">保存</u-button>
    </u-form>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useUserStore } from '@/stores/user.js'
import { getWarehouseDetail, updateWarehouse } from '@/api/warehouse.js'

const userStore = useUserStore()
const formRef = ref(null)
const loading = ref(false)
const id = ref('')
const form = reactive({
  name: '',
  description: ''
})
const rules = {
  name: [
    { required: true, message: '请输入仓库名称', trigger: ['blur', 'change'] },
    { min: 1, max: 64, message: '长度 1-64', trigger: 'blur' }
  ]
}

onLoad((q) => {
  id.value = q.id || ''
  if (!id.value) {
    uni.showToast({ title: '参数错误', icon: 'none' })
    return
  }
  if (!userStore.isAdmin) {
    uni.showToast({ title: '无权限', icon: 'none' })
    setTimeout(() => uni.navigateBack(), 1500)
    return
  }
  loadDetail()
})

async function loadDetail() {
  try {
    const res = await getWarehouseDetail(id.value)
    form.name = res.name || ''
    form.description = res.description || ''
  } catch (e) {
    uni.showToast({ title: '加载失败', icon: 'none' })
  }
}

async function onSubmit() {
  try {
    await formRef.value.validate()
  } catch (e) {
    return
  }
  loading.value = true
  try {
    await updateWarehouse(id.value, form)
    uni.showToast({ title: '保存成功' })
    uni.navigateBack()
  } catch (e) {
  } finally {
    loading.value = false
  }
}
</script>

<style lang="scss" scoped>
.page {
  padding: 24rpx;
}
.form {
  margin-top: 24rpx;
}
</style>
