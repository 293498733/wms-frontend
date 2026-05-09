<template>
  <div class="item-category-tree">
    <div class="tree-header">
      <span class="tree-title">物品分类</span>
      <el-button
        class="mr10"
        style="font-size:12px;line-height:14px"
        plain
        type="primary"
        icon="Plus"
        @click="$emit('add-type', false)"
      >
        新增分类
      </el-button>
    </div>

    <el-tree
      :data="treeOptionsList"
      :props="{ value: 'id', label: 'label', children: 'children' }"
      value-key="id"
      style="width: 400px;"
      class="mr10 mt10"
      node-key="id"
      :default-expand-all="true"
      :highlight-current="true"
      current-node-key="-1"
      draggable
      :allow-drop="allowDrop"
      :expand-on-click-node="false"
      @node-click="handleNodeClick"
      @node-drop="handleDrop"
    >
      <template #default="{ node, data }">
        <span class="custom-tree-node">
          <span>{{ node.label }}</span>
          <span>
            <el-button
              v-if="data.label !== '全部' && node.level < 2"
              type="primary"
              link
              icon="Plus"
              style="font-size: 12px"
              @click.stop="$emit('append-type', data)"
            >
              新增子分类
            </el-button>

            <el-button
              v-if="data.label !== '全部'"
              type="primary"
              link
              icon="Delete"
              style="font-size: 12px"
              @click.stop="$emit('remove-type', node, data)"
            >
              删除
            </el-button>

            <el-button
              v-if="data.label !== '全部'"
              type="primary"
              link
              icon="Edit"
              style="font-size: 12px"
              @click.stop="$emit('edit-type', node, data)"
            >
              修改
            </el-button>
          </span>
        </span>
      </template>
    </el-tree>
  </div>
</template>

<script setup>
defineProps({
  treeOptionsList: {
    type: Array,
    default: () => []
  },
  allowDrop: {
    type: Function,
    required: true
  }
})

const emit = defineEmits([
  'query-type',
  'add-type',
  'append-type',
  'edit-type',
  'remove-type',
  'node-drop'
])

function handleNodeClick(data, node) {
  emit('query-type', data, node)
}

function handleDrop(draggingNode, dropNode, dropType, ev) {
  emit('node-drop', draggingNode, dropNode, dropType, ev)
}
</script>

<style scoped>
.item-category-tree {
  width: 400px;
  margin-right: 10px;
}

.tree-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.tree-title {
  font-size: 18px;
  line-height: 18px;
}

.custom-tree-node {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
}

:deep(.el-tree-node__content) {
  display: flex;
  align-items: center;
  height: 35px;
  cursor: pointer;
}
</style>
