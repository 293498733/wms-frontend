<template>
  <el-drawer
    :title="title"
    v-model="localVisible"
    size="50%"
    append-to-body
    :close-on-click-modal="false"
  >
    <div class="drawer-body">
      <el-card>
        <template #header>
          <div class="card-header">规格型号信息</div>
        </template>

        <el-form ref="itemFormRef" :model="form" :rules="rules" label-width="100px">
          <el-row :gutter="24">
            <el-col :span="24">
              <el-form-item label="规格型号名称" prop="itemName">
                <el-input v-model="form.itemName" placeholder="请输入规格型号名称，如：A类电源" />
              </el-form-item>
            </el-col>

            <el-col :span="20">
              <el-form-item label="物品分类" prop="itemCategory">
                <el-tree-select
                  v-model="form.itemCategory"
                  :data="itemCategoryTreeSelectList"
                  :props="{ value: 'id', label: 'label', children: 'children' }"
                  value-key="id"
                  placeholder="请选择分类"
                  check-strictly
                  style="width: 100%;"
                />
              </el-form-item>
            </el-col>

            <el-col :span="4">
              <el-button
                link
                type="primary"
                icon="Plus"
                style="margin-top: 4px"
                @click="$emit('add-type')"
              >
                新增分类
              </el-button>
            </el-col>

            <el-col :span="12">
              <el-form-item label="编号" prop="itemCode">
                <el-input
                  v-model="form.itemCode"
                  placeholder="保存后自动生成，如 IM-DYMK-9T-M8X9K2Q"
                  disabled
                />
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item label="单位" prop="unit">
                <el-input v-model="form.unit" placeholder="请输入单位" />
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item label="品牌" prop="itemBrand">
                <el-select v-model="form.itemBrand" clearable filterable style="width: 100%;">
                  <el-option
                    v-for="item in itemBrandList"
                    :key="item.id"
                    :label="item.brandName"
                    :value="item.id"
                  />
                </el-select>
              </el-form-item>
            </el-col>

            <el-col :span="12">
              <el-form-item label="备注" prop="remark">
                <el-input v-model="form.remark" placeholder="请输入备注" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-card>

      <el-alert
        class="mt16"
        title="物品列表请通过“查看物品”进入维护"
        type="info"
        :closable="false"
      />
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button :loading="buttonLoading" type="primary" @click="$emit('submit')">确 定</el-button>
        <el-button @click="$emit('cancel')">取 消</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  form: {
    type: Object,
    required: true
  },
  rules: {
    type: Object,
    default: () => ({})
  },
  buttonLoading: {
    type: Boolean,
    default: false
  },
  itemCategoryTreeSelectList: {
    type: Array,
    default: () => []
  },
  itemBrandList: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits([
  'update:visible',
  'submit',
  'cancel',
  'add-type'
])

const localVisible = ref(props.visible)
const itemFormRef = ref()

watch(
  () => props.visible,
  (val) => {
    localVisible.value = val
  },
  { immediate: true }
)

watch(localVisible, (val) => {
  emit('update:visible', val)
})

function resetForm() {
  itemFormRef.value?.resetFields?.()
}

async function validateForm() {
  let itemValid = false
  await itemFormRef.value?.validate((valid) => {
    itemValid = valid
  })
  return itemValid
}

defineExpose({
  resetForm,
  validateForm
})
</script>

<style scoped>
.drawer-body {
  padding-bottom: 20px;
}

.mt16 {
  margin-top: 16px;
}

.card-header {
  font-weight: 600;
}

.dialog-footer {
  text-align: right;
}
</style>
