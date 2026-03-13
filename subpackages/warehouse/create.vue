<template>
  <view class="page">
    <u-form ref="formRef" :model="form" :rules="rules" labelPosition="top" class="form">
      <u-form-item label="仓库名称" prop="name" required>
        <u-input v-model="form.name" placeholder="请输入仓库名称" clearable />
      </u-form-item>
      <u-form-item label="描述" prop="description">
        <u-textarea v-model="form.description" placeholder="选填" />
      </u-form-item>
      <u-button type="primary" :loading="loading" @click="onSubmit">创建</u-button>
    </u-form>
  </view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { createWarehouse } from '@/api/warehouse.js'

const formRef = ref(null)
const loading = ref(false)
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

async function onSubmit() {
  try {
    await formRef.value.validate()
  } catch (e) {
    return
  }
  loading.value = true
  try {
    await createWarehouse(form)
    uni.showToast({ title: '创建成功' })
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
