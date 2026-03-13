<template>
  <view class="login-page">
    <view class="header">
      <text class="title">仓库管理</text>
      <text class="subtitle">请登录</text>
    </view>
    <u-form ref="formRef" :model="form" :rules="rules" labelPosition="top" class="form">
      <u-form-item label="用户名" prop="username" required>
        <u-input v-model="form.username" placeholder="请输入用户名" clearable />
      </u-form-item>
      <u-form-item label="密码" prop="password" required>
        <u-input v-model="form.password" type="password" placeholder="请输入密码" clearable />
      </u-form-item>
      <u-form-item>
        <u-checkbox v-model="form.remember" shape="circle">记住密码</u-checkbox>
      </u-form-item>
      <u-button type="primary" :loading="loading" @click="onSubmit" class="submit-btn">登录</u-button>
    </u-form>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useUserStore } from '@/stores/user.js'
import { login as loginApi } from '@/api/auth.js'

const userStore = useUserStore()
const formRef = ref(null)
const loading = ref(false)

const form = reactive({
  username: '',
  password: '',
  remember: false
})

const rules = {
  username: [
    { required: true, message: '请输入用户名', trigger: ['blur', 'change'] },
    { min: 1, max: 32, message: '用户名长度 1-32', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: ['blur', 'change'] },
    { min: 1, max: 64, message: '密码长度 1-64', trigger: 'blur' }
  ]
}

function loadRemember() {
  const username = uni.getStorageSync('remember_username')
  const password = uni.getStorageSync('remember_password')
  const remember = uni.getStorageSync('remember_checked')
  if (username) form.username = username
  if (password) form.password = password
  form.remember = !!remember
}

function saveRemember() {
  if (form.remember) {
    uni.setStorageSync('remember_username', form.username)
    uni.setStorageSync('remember_password', form.password)
    uni.setStorageSync('remember_checked', '1')
  } else {
    uni.removeStorageSync('remember_username')
    uni.removeStorageSync('remember_password')
    uni.removeStorageSync('remember_checked')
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
    const res = await loginApi({ username: form.username, password: form.password })
    userStore.login(res)
    saveRemember()
    uni.reLaunch({ url: '/pages/warehouse/list' })
  } catch (err) {
    // 错误已在 request 中 toast
  } finally {
    loading.value = false
  }
}

onMounted(loadRemember)
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  padding: 120rpx 48rpx 48rpx;
  box-sizing: border-box;
}
.header {
  margin-bottom: 80rpx;
  .title {
    display: block;
    font-size: 48rpx;
    font-weight: 600;
    color: #333;
  }
  .subtitle {
    font-size: 28rpx;
    color: #999;
    margin-top: 16rpx;
  }
}
.form {
  .submit-btn {
    margin-top: 48rpx;
  }
}
</style>
