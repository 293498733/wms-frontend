<template>
  <el-dialog
    :title="title"
    v-model="localVisible"
    width="500px"
    append-to-body
    :close-on-click-modal="false"
  >
    <el-form
      ref="itemCategoryFormRef"
      :model="form"
      :rules="rules"
      label-width="128px"
      @submit.native.prevent
    >
      <el-form-item label="上级分类" prop="parentId">
        <el-tree-select
          v-model="form.parentId"
          :data="itemCategoryTreeSelectList"
          :props="{ value: 'id', label: 'label', children: 'children' }"
          value-key="id"
          placeholder="上级分类"
          check-strictly
          style="width: 100%!important;"
          clearable
        />
      </el-form-item>

      <el-form-item label="物品分类名称" prop="categoryName">
        <el-input
          v-model="form.categoryName"
          placeholder="请输入物品分类名称"
          @keyup.enter="$emit('submit')"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div class="dialog-footer">
        <el-button :loading="buttonLoading" type="primary" @click="$emit('submit')">确 定</el-button>
        <el-button @click="$emit('cancel')">取 消</el-button>
      </div>
    </template>
  </el-dialog>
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
  }
})

defineEmits(['update:visible', 'submit', 'cancel'])

const localVisible = ref(props.visible)
const itemCategoryFormRef = ref()

watch(
  () => props.visible,
  (val) => {
    localVisible.value = val
  },
  { immediate: true }
)

watch(localVisible, () => {
  // 与当前父层绑定方式兼容，具体可后续再收敛
})

function resetForm() {
  itemCategoryFormRef.value?.resetFields?.()
}

async function validateForm() {
  let validResult = false
  await itemCategoryFormRef.value?.validate((valid) => {
    validResult = valid
  })
  return validResult
}

defineExpose({
  resetForm,
  validateForm
})
</script>

<style scoped>
.dialog-footer {
  text-align: right;
}
</style>
