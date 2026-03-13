<template>
  <view class="page">
    <view class="user-card card">
      <view class="avatar-wrap">
        <u-avatar :text="username.charAt(0)" size="80" />
      </view>
      <view class="info">
        <text class="username">{{ username }}</text>
        <text class="role">角色：{{ roleText }}</text>
      </view>
    </view>
    <view class="menu-list card">
      <view class="menu-item" @click="showPwdModal = true">
        <text>修改密码</text>
        <u-icon name="arrow-right" size="16" />
      </view>
      <view class="menu-item danger" @click="onLogout">
        <text>退出登录</text>
        <u-icon name="arrow-right" size="16" />
      </view>
    </view>
    <u-modal
      :show="showPwdModal"
      title="修改密码"
      :show-cancel-button="true"
      @confirm="onConfirmPwd"
      @cancel="showPwdModal = false"
      @close="showPwdModal = false"
    >
      <view class="pwd-form">
        <u-form ref="pwdFormRef" :model="pwdForm" :rules="pwdRules" labelPosition="top">
          <u-form-item label="原密码" prop="oldPassword" required>
            <u-input v-model="pwdForm.oldPassword" type="password" placeholder="请输入原密码" />
          </u-form-item>
          <u-form-item label="新密码" prop="newPassword" required>
            <u-input v-model="pwdForm.newPassword" type="password" placeholder="请输入新密码" />
          </u-form-item>
          <u-form-item label="确认新密码" prop="confirmPassword" required>
            <u-input v-model="pwdForm.confirmPassword" type="password" placeholder="请再次输入新密码" />
          </u-form-item>
        </u-form>
      </view>
    </u-modal>
  </view>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useUserStore } from '@/stores/user.js'
import { changePassword } from '@/api/auth.js'

const userStore = useUserStore()
const showPwdModal = ref(false)
const pwdFormRef = ref(null)
const pwdSubmitting = ref(false)

const username = computed(() => userStore.username || '用户')
const roleText = computed(() => {
  const r = userStore.role
  return r === 'admin' ? '管理员' : (r || '普通用户')
})

const pwdForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const pwdRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: ['blur', 'change'] }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: ['blur', 'change'] },
    { min: 6, max: 64, message: '长度 6-64', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: ['blur', 'change'] },
    {
      validator: (rule, value, callback) => {
        if (value !== pwdForm.newPassword) callback(new Error('两次输入不一致'))
        else callback()
      },
      trigger: 'blur'
    }
  ]
}

async function onConfirmPwd() {
  try {
    await pwdFormRef.value.validate()
  } catch (e) {
    return
  }
  if (pwdSubmitting.value) return
  pwdSubmitting.value = true
  try {
    await changePassword({
      oldPassword: pwdForm.oldPassword,
      newPassword: pwdForm.newPassword
    })
    uni.showToast({ title: '修改成功，请重新登录' })
    showPwdModal.value = false
    pwdForm.oldPassword = ''
    pwdForm.newPassword = ''
    pwdForm.confirmPassword = ''
    setTimeout(() => userStore.logout(), 1500)
  } catch (e) {
    // toast in request
  } finally {
    pwdSubmitting.value = false
  }
}

function onLogout() {
  uni.showModal({
    title: '确认退出',
    content: '确定退出登录吗？',
    success: (res) => {
      if (res.confirm) userStore.logout()
    }
  })
}
</script>

<style lang="scss" scoped>
.page {
  padding: 24rpx;
  min-height: 100vh;
}
.card {
  background: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.05);
}
.user-card {
  display: flex;
  align-items: center;
  gap: 24rpx;
}
.avatar-wrap {
  flex-shrink: 0;
}
.info {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
}
.username {
  font-size: 36rpx;
  font-weight: 600;
  color: #333;
}
.role {
  font-size: 26rpx;
  color: #666;
}
.menu-list {
  padding: 0;
}
.menu-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 28rpx 24rpx;
  font-size: 30rpx;
  color: #333;
  border-bottom: 1rpx solid #f0f0f0;
}
.menu-item:last-child {
  border-bottom: none;
}
.menu-item.danger {
  color: #ff4444;
}
.pwd-form {
  padding: 24rpx 0;
}
</style>
