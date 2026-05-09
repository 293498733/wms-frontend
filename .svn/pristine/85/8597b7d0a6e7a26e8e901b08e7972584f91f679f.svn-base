<template>
  <el-drawer
    :model-value="modelValue"
    title="选择物品分类"
    direction="btt"
    size="80%"
    destroy-on-close
    class="category-select-drawer"
    @close="handleClose"
  >
    <div class="category-select-drawer__body">
      <div class="category-select-drawer__tip">请选择最合适的物品分类</div>

      <div class="category-select-drawer__tree-wrap">
        <el-tree
          ref="treeRef"
          :data="treeData"
          node-key="id"
          :props="{ value: 'id', label: 'label', children: 'children' }"
          :expand-on-click-node="true"
          :highlight-current="true"
          :default-expand-all="true"
          @node-click="handleNodeClick"
        />
      </div>

      <div class="category-select-drawer__footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" :disabled="!selectedNode" @click="handleConfirm">确认</el-button>
      </div>
    </div>
  </el-drawer>
</template>

<script setup name="CategorySelectDrawer">
import { nextTick, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  treeData: { type: Array, default: () => [] },
  currentValue: { type: [String, Number], default: '' }
})

const emit = defineEmits(['update:modelValue', 'confirm'])

const treeRef = ref()
const selectedNode = ref(null)

watch(
  () => props.modelValue,
  async val => {
    if (!val) return

    await nextTick()
    if (!props.currentValue) {
      selectedNode.value = null
      treeRef.value?.setCurrentKey?.(null)
      return
    }

    const node = treeRef.value?.getNode?.(props.currentValue)
    if (node?.data) {
      selectedNode.value = node.data
      treeRef.value?.setCurrentKey?.(props.currentValue)
    } else {
      selectedNode.value = null
      treeRef.value?.setCurrentKey?.(null)
    }
  },
  { immediate: true }
)

function handleNodeClick(data) {
  if (data?.id === -1) return
  selectedNode.value = data
}

function handleClose() {
  emit('update:modelValue', false)
}

function handleConfirm() {
  if (!selectedNode.value) {
    ElMessage.warning('请选择物品分类')
    return
  }
  emit('confirm', selectedNode.value)
  emit('update:modelValue', false)
}
</script>

<style scoped lang="scss" src="./category-select-drawer.scss"></style>
