<template>
  <el-form :model="queryParams" ref="queryFormRef" :inline="true" label-width="96px">
    <el-form-item label="规格型号编号" prop="itemCode">
      <el-input
        v-model="queryParams.itemCode"
        placeholder="请输入规格型号编号"
        clearable
        @keyup.enter="$emit('search')"
      />
    </el-form-item>

    <el-form-item label="规格型号名称" prop="itemName">
      <el-input
        v-model="queryParams.itemName"
        placeholder="请输入规格型号名称"
        clearable
        @keyup.enter="$emit('search')"
      />
    </el-form-item>

    <el-form-item label="物品品牌" prop="itemBrand">
      <el-select v-model="queryParams.itemBrand" clearable filterable>
        <el-option
          v-for="item in brandList"
          :key="item.id"
          :label="item.brandName"
          :value="item.id"
        />
      </el-select>
    </el-form-item>

    <el-form-item>
      <el-button type="primary" icon="Search" @click="$emit('search')">搜索</el-button>
      <el-button icon="Refresh" @click="$emit('reset')">重置</el-button>
    </el-form-item>
  </el-form>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  queryParams: {
    type: Object,
    required: true
  },
  brandList: {
    type: Array,
    default: () => []
  }
})

defineEmits(['search', 'reset'])

const queryFormRef = ref()

function resetForm() {
  queryFormRef.value?.resetFields?.()
}

defineExpose({
  resetForm
})
</script>
