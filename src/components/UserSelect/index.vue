<template>
  <div class="user-select">
    <el-select
      v-model="innerValue"
      :placeholder="placeholder"
      :clearable="clearable"
      :disabled="disabled"
      filterable
      remote
      reserve-keyword
      :remote-method="queryUsers"
      :loading="loading"
      style="width: 100%"
      @change="handleChange"
      @clear="handleClear"
      @visible-change="handleVisibleChange"
    >
      <el-option
        v-for="user in userOptions"
        :key="user.userId"
        :label="formatUserLabel(user)"
        :value="user.userId"
      />
    </el-select>
  </div>
</template>

<script setup name="UserSelect">
import { onMounted, ref, watch } from "vue";
import { listUser } from "@/api/system/user";

const props = defineProps({
  modelValue: {
    type: [String, Number, null],
    default: undefined
  },
  userName: {
    type: String,
    default: ""
  },
  placeholder: {
    type: String,
    default: "请选择用户"
  },
  clearable: {
    type: Boolean,
    default: true
  },
  disabled: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    default: "1"
  }
});

const emit = defineEmits([
  "update:modelValue",
  "update:userName",
  "change"
]);

const innerValue = ref(props.modelValue);
const userOptions = ref([]);
const userMap = ref(new Map());
const loading = ref(false);
const hasLoaded = ref(false);

watch(
  () => props.modelValue,
  val => {
    innerValue.value = val;
    ensureCurrentOption();
  }
);

watch(
  () => props.userName,
  () => {
    ensureCurrentOption();
  }
);

function formatUserLabel(user = {}) {
  const name = user.nickName || user.userName || "";
  const deptName = user.dept?.deptName || user.deptName || "";
  return deptName ? `${name} / ${deptName}` : name;
}

function normalizeUser(user = {}) {
  return {
    ...user,
    userId: user.userId,
    nickName: user.nickName || user.userName || props.userName || "",
    userName: user.userName || ""
  };
}

function rebuildUserMap(list = []) {
  userMap.value = new Map(list.map(user => [String(user.userId), user]));
}

function ensureCurrentOption() {
  const userId = innerValue.value;
  if (userId === undefined || userId === null || userId === "") {
    return;
  }

  const key = String(userId);
  if (userMap.value.has(key)) {
    return;
  }

  const current = normalizeUser({
    userId,
    nickName: props.userName,
    userName: props.userName
  });
  userOptions.value = [current, ...userOptions.value];
  rebuildUserMap(userOptions.value);
}

async function queryUsers(keyword = "") {
  loading.value = true;
  try {
    const params = {
      pageNum: 1,
      pageSize: 20,
      status: props.status
    };
    if (keyword) {
      params.nickName = keyword;
    }

    const response = await listUser(params);
    const rows = (response.rows || []).map(normalizeUser);
    const currentOptions = userOptions.value.filter(user => String(user.userId) === String(innerValue.value));
    const merged = [...currentOptions, ...rows];
    const deduped = Array.from(new Map(merged.map(user => [String(user.userId), user])).values());

    userOptions.value = deduped;
    rebuildUserMap(deduped);
    ensureCurrentOption();
    hasLoaded.value = true;
  } catch (error) {
    console.error("查询用户列表失败", error);
  } finally {
    loading.value = false;
  }
}

function handleVisibleChange(visible) {
  if (visible && !hasLoaded.value) {
    queryUsers("");
  }
}

function handleChange(val) {
  emit("update:modelValue", val);

  const row = userMap.value.get(String(val));
  const userName = row?.nickName || row?.userName || "";
  emit("update:userName", userName);
  emit("change", {
    userId: val,
    userName,
    row: row || null
  });
}

function handleClear() {
  emit("update:modelValue", undefined);
  emit("update:userName", "");
  emit("change", {
    userId: undefined,
    userName: "",
    row: null
  });
}

onMounted(() => {
  ensureCurrentOption();
});
</script>

<style scoped lang="scss">
.user-select {
  width: 100%;
}
</style>
