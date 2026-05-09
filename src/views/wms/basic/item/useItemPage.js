import { computed, getCurrentInstance, nextTick, onMounted, reactive, ref, toRefs } from 'vue'
import { useRoute } from 'vue-router'

import { delItem, addItem, updateItem, listItemPage } from '@/api/wms/item'
import {
  updateItemCategory,
  addItemCategory,
  delItemCategory,
  updateOrderNum
} from '@/api/wms/itemCategory'
import { useWmsStore } from '@/store/modules/wms'

export default function useItemPage(refs = {}) {
  const { queryRef, itemDrawerRef, itemCategoryDialogRef } = refs

  const route = useRoute()
  const { proxy } = getCurrentInstance()
  const wmsStore = useWmsStore()

  const loading = ref(true)
  const buttonLoading = ref(false)

  const total = ref(0)
  const itemList = ref([])

  const itemListDrawer = reactive({
    visible: false,
    itemId: undefined
  })

  const qrGenerateDialog = reactive({
    visible: false,
    items: []
  })

  const dialog = reactive({
    visible: false,
    title: ''
  })

  const categoryDialog = reactive({
    visible: false,
    title: ''
  })

  const initFormData = {
    id: undefined,
    itemCode: undefined,
    itemName: undefined,
    itemCategory: undefined,
    unit: undefined,
    itemBrand: undefined,
    remark: undefined
  }

  const initCategoryFormData = {
    id: undefined,
    parentId: undefined,
    ancestors: undefined,
    categoryName: undefined,
    orderNum: 0,
    status: undefined
  }

  const data = reactive({
    form: { ...initFormData },
    queryParams: {
      pageNum: 1,
      pageSize: 10,
      itemCode: undefined,
      itemName: undefined,
      itemBrand: undefined,
      itemCategory: undefined
    },
    rules: {
      itemName: [{ required: true, message: '规格型号名称不能为空', trigger: 'blur' }],
      itemCategory: [{ required: true, message: '物品分类不能为空', trigger: 'change' }]
    }
  })

  const categoryData = reactive({
    form: { ...initCategoryFormData },
    rules: {
      categoryName: [{ required: true, message: '物品分类名称不能为空', trigger: 'blur' }]
    }
  })

  const { queryParams, form, rules } = toRefs(data)
  const { form: categoryForm, rules: typeRules } = toRefs(categoryData)

  const itemCategoryTreeSelectList = computed(() => wmsStore.itemCategoryTreeList)

  const itemCategoryTreeOptionsList = computed(() => {
    const data = [...itemCategoryTreeSelectList.value]
    data.unshift({
      id: -1,
      label: '全部',
      children: []
    })
    return data
  })

  const currentItemForView = computed(() => {
    if (!itemListDrawer.itemId) return null
    return itemList.value.find(it => it.id === itemListDrawer.itemId) || null
  })

  async function getList() {
    loading.value = true
    try {
      const res = await listItemPage(queryParams.value)
      itemList.value = res.rows || []
      total.value = res.total || 0

      if (itemListDrawer.visible && itemList.value.length) {
        const exists = itemList.value.some(it => it.id === itemListDrawer.itemId)
        if (!exists) {
          itemListDrawer.itemId = undefined
          itemListDrawer.visible = false
        }
      }
    } finally {
      loading.value = false
    }
  }

  function handleViewItems(row) {
    itemListDrawer.itemId = row?.id
    itemListDrawer.visible = true
  }

  function handleOpenQrGenerate(rows = []) {
    qrGenerateDialog.items = Array.isArray(rows) ? rows : [rows]
    qrGenerateDialog.visible = qrGenerateDialog.items.length > 0
  }

  function handleQuery() {
    queryParams.value.pageNum = 1
    getList()
  }

  function resetQuery() {
    queryParams.value.itemCategory = undefined
    queryRef?.value?.resetForm?.()
    handleQuery()
  }

  function reset() {
    form.value = { ...initFormData }
    itemDrawerRef?.value?.resetForm?.()
  }

  function resetType() {
    categoryForm.value = { ...initCategoryFormData }
    itemCategoryDialogRef?.value?.resetForm?.()
  }

  function cancel() {
    reset()
    dialog.visible = false
  }

  function cancelType() {
    resetType()
    categoryDialog.visible = false
  }

  function handleAdd() {
    dialog.visible = true
    dialog.title = '新增规格型号'
    nextTick(() => {
      reset()
    })
  }

  async function handleUpdate(row) {
    dialog.visible = true
    dialog.title = '修改规格型号'
    nextTick(() => {
      reset()
      Object.assign(form.value, row || {})
    })
  }

  async function handleDelete(row) {
    const itemId = row?.id
    if (!itemId) return

    await proxy?.$modal.confirm(`确认删除规格型号【${row?.itemName}】吗？`)
    loading.value = true
    await delItem(itemId).finally(() => {
      loading.value = false
    })
    proxy?.$modal.msgSuccess('删除成功')
    await getList()
  }

  function handleAddType(showResetParent = false) {
    categoryDialog.title = '新增物品分类'
    categoryDialog.visible = true
    if (showResetParent) {
      categoryForm.value.parentId = undefined
    }
    nextTick(() => {
      categoryForm.value.id = undefined
      categoryForm.value.categoryName = undefined
    })
  }

  function appendCategory(data) {
    categoryForm.value.id = undefined
    categoryForm.value.categoryName = undefined
    categoryForm.value.parentId = data.id
    categoryDialog.title = '新增物品分类'
    categoryDialog.visible = true
  }

  function editCategory(node, data) {
    if (node.level > 1) {
      categoryForm.value.parentId = node.parent.data.id
    }
    categoryForm.value.id = data.id
    categoryForm.value.categoryName = data.label
    categoryDialog.title = '修改物品分类'
    categoryDialog.visible = true
  }

  async function removeCategory(node, data) {
    const categoryId = data.id
    await proxy?.$modal.confirm(`确认删除分类【${data.label}】吗？`)
    await delItemCategory(categoryId)
    proxy?.$modal.msgSuccess('删除成功')
    await wmsStore.getItemCategoryList()
    await wmsStore.getItemCategoryTreeList()
  }

  function handleQueryType(nodeData, node) {
    queryParams.value.pageNum = 1
    const data = node?.data || nodeData
    if (data.label === '全部') {
      queryParams.value.itemCategory = ''
    } else {
      queryParams.value.itemCategory = data.id
    }
    getList()
  }

  function collapse(draggingNode, dropNode, type) {
    if (
      draggingNode.data.label !== '全部' &&
      draggingNode.level === dropNode.level &&
      draggingNode.parent.id === dropNode.parent.id
    ) {
      if (dropNode.data.label === '全部') {
        return type === 'next'
      }
      return type === 'prev' || type === 'next'
    }
    return false
  }

  async function handleNodeDrop(draggingNode, dropNode) {
    if (dropNode.level === 1) {
      await updateOrderNum(dropNode.parent.data.filter(it => it.id !== -1))
    } else {
      await updateOrderNum(dropNode.parent.data.children)
    }
    await wmsStore.getItemCategoryTreeList()
  }

  async function submitForm() {
    const valid = await itemDrawerRef?.value?.validateForm?.()
    if (!valid) return

    buttonLoading.value = true
    try {
      if (form.value.id) {
        await updateItem(form.value)
        proxy?.$modal.msgSuccess('修改成功')
      } else {
        await addItem(form.value)
        proxy?.$modal.msgSuccess('新增成功')
      }
      dialog.visible = false
      await getList()
    } finally {
      buttonLoading.value = false
    }
  }

  async function submitCategoryForm() {
    const valid = await itemCategoryDialogRef?.value?.validateForm?.()
    if (!valid) return

    buttonLoading.value = true
    try {
      if (categoryForm.value.id) {
        await updateItemCategory(categoryForm.value)
      } else {
        await addItemCategory(categoryForm.value)
      }
      proxy?.$modal.msgSuccess(categoryForm.value.id ? '修改成功' : '新增成功')
      categoryDialog.visible = false
      await wmsStore.getItemCategoryList()
      await wmsStore.getItemCategoryTreeList()
    } finally {
      buttonLoading.value = false
    }
  }

  onMounted(() => {
    nextTick(() => {
      getList()
      if (route.query.openDrawer) {
        handleAdd()
      }
    })
  })

  return {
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
    handleViewItems,
    handleOpenQrGenerate,
    handleQuery,
    resetQuery,
    handleAdd,
    handleUpdate,
    handleDelete,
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
  }
}
