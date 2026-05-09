<template>
  <div className="app-container">
    <el-card>
      <ItemQuery
        ref="queryRef"
        :query-params="queryParams"
        :brand-list="wmsStore.itemBrandList"
        @search="handleQuery"
        @reset="resetQuery"
      />
    </el-card>

    <el-card className="mt20">
      <div className="item-page-layout">
        <ItemCategoryTree
          :tree-options-list="itemCategoryTreeOptionsList"
          :allow-drop="collapse"
          @query-type="handleQueryType"
          @add-type="handleAddType"
          @append-type="appendCategory"
          @edit-type="editCategory"
          @remove-type="removeCategory"
          @node-drop="handleNodeDrop"
        />

        <div className="item-main-panel">
          <ItemTable
            :loading="loading"
            :item-list="itemList"
            :total="total"
            :query-params="queryParams"
            :brand-map="wmsStore.itemBrandMap"
            :category-map="wmsStore.itemCategoryMap"
            @add="handleAdd"
            @view-items="handleViewItems"
            @edit="handleUpdate"
            @delete="handleDelete"
            @page-change="getList"
            @generate-qrcode="handleOpenQrGenerate"
          />
        </div>
      </div>
    </el-card>

    <ItemListDrawer
      v-model:visible="itemListDrawer.visible"
      :current-item="currentItemForView"
    />

    <ItemQrGenerateDialog
      v-model:visible="qrGenerateDialog.visible"
      :selected-items="qrGenerateDialog.items"
    />

    <ItemDrawer
      ref="itemDrawerRef"
      :visible="dialog.visible"
      :title="dialog.title"
      :form="form"
      :rules="rules"
      :button-loading="buttonLoading"
      :item-category-tree-select-list="itemCategoryTreeSelectList"
      :item-brand-list="wmsStore.itemBrandList"
      @update:visible="dialog.visible = $event"
      @submit="submitForm"
      @cancel="cancel"
      @add-type="handleAddType(true)"
    />

    <ItemCategoryDialog
      ref="itemCategoryDialogRef"
      :visible="categoryDialog.visible"
      :title="categoryDialog.title"
      :form="categoryForm"
      :rules="typeRules"
      :button-loading="buttonLoading"
      :item-category-tree-select-list="itemCategoryTreeSelectList"
      @update:visible="categoryDialog.visible = $event"
      @submit="submitCategoryForm"
      @cancel="cancelType"
    />
  </div>
</template>

<script setup name="Item">
import {ref} from 'vue'
import ItemQuery from './components/ItemQuery.vue'
import ItemCategoryTree from './components/ItemCategoryTree.vue'
import ItemTable from './components/ItemTable.vue'
import ItemListDrawer from './components/ItemListDrawer.vue'
import ItemQrGenerateDialog from './components/ItemQrGenerateDialog.vue'
import ItemDrawer from './components/ItemDrawer.vue'
import ItemCategoryDialog from './components/ItemCategoryDialog.vue'
import useItemPage from './useItemPage'

const queryRef = ref()
const itemDrawerRef = ref()
const itemCategoryDialogRef = ref()

const {
  wmsStore,
  queryParams,
  form,
  rules,
  categoryForm,
  typeRules,
  dialog,
  categoryDialog,
  itemListDrawer,
  qrGenerateDialog,
  itemList,
  total,
  loading,
  buttonLoading,
  currentItemForView,
  itemCategoryTreeSelectList,
  itemCategoryTreeOptionsList,
  getList,
  handleQuery,
  resetQuery,
  handleAdd,
  handleViewItems,
  handleUpdate,
  handleDelete,
  handleOpenQrGenerate,
  handleQueryType,
  handleAddType,
  appendCategory,
  editCategory,
  removeCategory,
  submitForm,
  submitCategoryForm,
  cancel,
  cancelType,
  collapse,
  handleNodeDrop
} = useItemPage({
  queryRef,
  itemDrawerRef,
  itemCategoryDialogRef
})
</script>

<style scoped>
.item-page-layout {
  display: flex;
  align-items: flex-start;
}

.item-main-panel {
  flex: 1;
  min-width: 0;
}
</style>
