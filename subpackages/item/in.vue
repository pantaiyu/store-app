<template>
  <view class="page">
    <u-form ref="formRef" :model="form" :rules="rules" labelPosition="top" class="form">
      <u-form-item label="选择仓库" prop="warehouseId" required>
        <picker :value="warehouseIndex" :range="warehouseList" range-key="name" @change="onWarehouseChange">
          <view class="picker-value">{{ warehouseName || '请选择仓库' }}</view>
        </picker>
      </u-form-item>
      <u-form-item label="物品名称" prop="name" required>
        <u-input v-model="form.name" placeholder="请输入物品名称" clearable />
      </u-form-item>
      <u-form-item label="数量" prop="quantity" required>
        <u-input v-model.number="form.quantity" type="digit" placeholder="请输入数量" />
      </u-form-item>
      <u-form-item label="备注" prop="remark">
        <u-textarea v-model="form.remark" placeholder="选填" />
      </u-form-item>
      <u-form-item label="图片">
        <u-upload
          :fileList="fileList"
          @afterRead="afterRead"
          @delete="onDeleteFile"
          name="1"
          multiple
          :maxCount="5"
        />
      </u-form-item>
      <u-button type="primary" :loading="loading" @click="onSubmit">存入</u-button>
    </u-form>
  </view>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useWarehouseStore } from '@/stores/warehouse.js'
import { getWarehouseList } from '@/api/warehouse.js'
import { storeItem, uploadFile } from '@/api/item.js'

const warehouseStore = useWarehouseStore()
const warehouseId = ref('')
const warehouseList = ref([])
const formRef = ref(null)
const loading = ref(false)
const fileList = ref([])
const uploadUrls = ref([])

const warehouseIndex = ref(0)
const warehouseName = computed(() => {
  const w = warehouseList.value[warehouseIndex.value]
  return w ? w.name : ''
})
function onWarehouseChange(e) {
  const idx = Number(e.detail.value)
  warehouseIndex.value = idx
  const w = warehouseList.value[idx]
  if (w) warehouseId.value = w.id
}

const form = reactive({
  warehouseId: '',
  name: '',
  quantity: 1,
  remark: ''
})

const rules = {
  name: [
    { required: true, message: '请输入物品名称', trigger: ['blur', 'change'] },
    { min: 1, max: 64, message: '长度 1-64', trigger: 'blur' }
  ],
  quantity: [
    { required: true, message: '请输入数量', trigger: ['blur', 'change'] },
    { type: 'number', min: 1, message: '数量至少为 1', trigger: 'blur' }
  ]
}

async function afterRead(e) {
  const files = e.file ? [e.file] : (e.files || [])
  for (const f of files) {
    if (!f.url) continue
    try {
      const url = await uploadFile(f.url)
      uploadUrls.value.push(url)
      fileList.value.push({ url: f.url, status: 'success' })
    } catch (err) {
      uni.showToast({ title: '上传失败', icon: 'none' })
    }
  }
}

function onDeleteFile(e) {
  const idx = e.index
  fileList.value.splice(idx, 1)
  uploadUrls.value.splice(idx, 1)
}

async function loadWarehouses() {
  try {
    const res = await getWarehouseList()
    warehouseList.value = Array.isArray(res) ? res : (res.list || res.data || [])
    if (warehouseId.value) {
      const idx = warehouseList.value.findIndex((x) => String(x.id) === String(warehouseId.value))
      warehouseIndex.value = idx >= 0 ? idx : 0
      if (idx < 0 && warehouseList.value.length) warehouseId.value = warehouseList.value[0].id
    } else if (warehouseStore.currentWarehouseId) {
      warehouseId.value = warehouseStore.currentWarehouseId
      const idx = warehouseList.value.findIndex((x) => String(x.id) === String(warehouseId.value))
      warehouseIndex.value = idx >= 0 ? idx : 0
    } else if (warehouseList.value.length) {
      warehouseIndex.value = 0
      warehouseId.value = warehouseList.value[0].id
    }
    form.warehouseId = warehouseId.value
  } catch (e) {}
}

async function onSubmit() {
  form.warehouseId = warehouseId.value
  if (!form.warehouseId) {
    uni.showToast({ title: '请选择仓库', icon: 'none' })
    return
  }
  try {
    await formRef.value.validate()
  } catch (e) {
    return
  }
  loading.value = true
  try {
    await storeItem({
      warehouseId: form.warehouseId,
      name: form.name,
      quantity: Number(form.quantity) || 1,
      remark: form.remark || undefined,
      images: uploadUrls.value.length ? uploadUrls.value : undefined
    })
    uni.showToast({ title: '存入成功' })
    uploadUrls.value = []
    fileList.value = []
    form.name = ''
    form.quantity = 1
    form.remark = ''
    setTimeout(() => uni.navigateBack(), 1500)
  } catch (e) {
  } finally {
    loading.value = false
  }
}

onLoad((q) => {
  warehouseId.value = q.warehouseId || warehouseStore.currentWarehouseId || ''
})
onMounted(loadWarehouses)
</script>

<style lang="scss" scoped>
.page {
  padding: 24rpx;
}
.form {
  margin-top: 24rpx;
}
.picker-value {
  font-size: 28rpx;
  color: #333;
  padding: 20rpx 0;
}
</style>
