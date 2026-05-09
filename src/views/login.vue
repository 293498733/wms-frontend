<template>
  <div class="login" :class="{ 'mobile-mode': isMobile }">
    <el-form ref="loginRef" :model="loginForm" :rules="loginRules" class="login-form">
      <h3 class="title">SAIER-WMS后台管理系统</h3>

      <el-form-item prop="username">
        <el-input
          v-model="loginForm.username"
          type="text"
          size="large"
          auto-complete="off"
          placeholder="账号"
        >
          <template #prefix>
            <svg-icon icon-class="user" class="el-input__icon input-icon" />
          </template>
        </el-input>
      </el-form-item>

      <el-form-item prop="password">
        <el-input
          v-model="loginForm.password"
          type="password"
          size="large"
          auto-complete="off"
          placeholder="密码"
          show-password
          @keyup.enter="handleLogin"
        >
          <template #prefix>
            <svg-icon icon-class="password" class="el-input__icon input-icon" />
          </template>
        </el-input>
      </el-form-item>

      <el-form-item prop="code" v-if="captchaEnabled">
        <div class="captcha-wrap">
          <el-input
            v-model="loginForm.code"
            size="large"
            auto-complete="off"
            placeholder="验证码"
            @keyup.enter="handleLogin"
          >
            <template #prefix>
              <svg-icon icon-class="validCode" class="el-input__icon input-icon" />
            </template>
          </el-input>
          <div class="login-code" @click="getCode">
            <img :src="codeUrl" class="login-code-img" alt="验证码" />
          </div>
        </div>
      </el-form-item>

      <div class="login-options">
        <el-checkbox v-model="loginForm.rememberMe">记住密码</el-checkbox>
      </div>

      <el-form-item class="login-btn-item">
        <el-button
          :loading="loading"
          size="large"
          type="primary"
          class="login-btn"
          @click.prevent="handleLogin"
        >
          <span v-if="!loading">登 录</span>
          <span v-else>登 录 中...</span>
        </el-button>
      </el-form-item>
    </el-form>

    <div class="el-login-footer"></div>
  </div>
</template>

<script setup>
import { computed, getCurrentInstance, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getCodeImg } from "@/api/login";
import Cookies from "js-cookie";
import { encrypt, decrypt } from "@/utils/jsencrypt";
import useUserStore from "@/store/modules/user";

const userStore = useUserStore();
const router = useRouter();
const route = useRoute();
const { proxy } = getCurrentInstance();

const loginForm = ref({
  username: "",
  password: "",
  rememberMe: false,
  code: "",
  uuid: ""
});

const loginRules = {
  username: [{ required: true, trigger: "blur", message: "请输入您的账号" }],
  password: [{ required: true, trigger: "blur", message: "请输入您的密码" }],
  code: [{ required: true, trigger: "change", message: "请输入验证码" }]
};

const codeUrl = ref("");
const loading = ref(false);
const captchaEnabled = ref(true);
const redirect = ref(undefined);
const otherQuery = ref({});

function checkMobileDevice() {
  const ua = navigator.userAgent.toLowerCase();
  return /android|iphone|ipad|ipod|mobile|blackberry|iemobile|opera mini/i.test(ua);
}

const isMobile = computed(() => checkMobileDevice());

watch(
  () => route.query,
  query => {
    redirect.value = query.redirect;
    otherQuery.value = getOtherQuery(query);
  },
  { immediate: true }
);

function getOtherQuery(query) {
  return Object.keys(query).reduce((acc, cur) => {
    if (cur !== "redirect") {
      acc[cur] = query[cur];
    }
    return acc;
  }, {});
}

function isDefaultPcHomePath(path) {
  return !path || path === "/" || path === "/index" || path === "/dashboard" || path === "/description";
}

function resolveLoginTargetPath() {
  const currentRedirect = redirect.value;

  if (isMobile.value) {
    if (isDefaultPcHomePath(currentRedirect)) {
      return "/m/index";
    }
    return currentRedirect || "/m/index";
  }

  return currentRedirect || "/index";
}

function handleLogin() {
  proxy.$refs.loginRef.validate(valid => {
    if (!valid) return;

    loading.value = true;

    if (loginForm.value.rememberMe) {
      Cookies.set("username", loginForm.value.username, { expires: 30 });
      Cookies.set("password", encrypt(loginForm.value.password), { expires: 30 });
      Cookies.set("rememberMe", loginForm.value.rememberMe, { expires: 30 });
    } else {
      Cookies.remove("username");
      Cookies.remove("password");
      Cookies.remove("rememberMe");
    }

    userStore.login(loginForm.value).then(() => {
      const targetPath = resolveLoginTargetPath();
      router.push({
        path: targetPath,
        query: otherQuery.value
      });
    }).catch(() => {
      loading.value = false;
      if (captchaEnabled.value) {
        getCode();
      }
    });
  });
}

function getCode() {
  getCodeImg().then(res => {
    captchaEnabled.value = res.data.captchaEnabled === undefined ? true : res.data.captchaEnabled;
    if (captchaEnabled.value) {
      codeUrl.value = "data:image/gif;base64," + res.data.img;
      loginForm.value.uuid = res.data.uuid;
    }
  });
}

function getCookie() {
  const username = Cookies.get("username");
  const password = Cookies.get("password");
  const rememberMe = Cookies.get("rememberMe");
  loginForm.value = {
    username: username === undefined ? loginForm.value.username : username,
    password: password === undefined ? loginForm.value.password : decrypt(password),
    rememberMe: rememberMe === undefined ? false : Boolean(rememberMe),
    code: "",
    uuid: loginForm.value.uuid
  };
}

getCode();
getCookie();
</script>

<style lang="scss" scoped>
.login {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 0;
  background-image: url("../assets/images/login-background.jpg");
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.title {
  margin: 0 auto 30px auto;
  text-align: center;
  color: #707070;
}

.login-form {
  border-radius: 6px;
  background: #ffffff;
  width: 400px;
  padding: 25px 25px 5px 25px;
  box-sizing: border-box;

  .el-input {
    height: 40px;

    input {
      height: 40px;
    }
  }

  .input-icon {
    height: 39px;
    width: 14px;
    margin-left: 0;
  }
}

.captcha-wrap {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
}

.captcha-wrap :deep(.el-input) {
  flex: 1;
  min-width: 0;
}

.login-code {
  width: 120px;
  min-width: 120px;
  height: 40px;
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border: 1px solid #dcdfe6;

  img {
    vertical-align: middle;
  }
}

.login-code-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding-left: 0;
}

.mobile-mode .login-code {
  width: 116px;
  min-width: 116px;
  height: 42px;
  border-radius: 8px;
  border: 1px solid #dcdfe6;
  background: #fff;
}

.mobile-mode .login-code-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

@media (max-width: 480px) {
  .mobile-mode .login-code {
    width: 110px;
    min-width: 110px;
  }
}

@media (max-width: 360px) {
  .mobile-mode .captcha-wrap {
    gap: 6px;
  }

  .mobile-mode .login-code {
    width: 104px;
    min-width: 104px;
  }
}

.login-options {
  margin: 0 0 25px 0;
}

.login-btn-item {
  width: 100%;
}

.login-btn {
  width: 80%;
}

.el-login-footer {
  height: 40px;
  line-height: 40px;
  position: fixed;
  bottom: 0;
  width: 100%;
  text-align: center;
  color: #fff;
  font-family: Arial;
  font-size: 12px;
  letter-spacing: 1px;
}

.login-code-img {
  height: 40px;
  width: 100%;
  object-fit: cover;
  padding-left: 0;
}

/* 只在手机端覆盖，不动PC */
.mobile-mode {
  padding: 14px;
  box-sizing: border-box;
  align-items: center;
  background-position: center;
}

.mobile-mode .login-form {
  width: 100%;
  max-width: 380px;
  padding: 22px 16px 14px 16px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.97);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.14);
}

.mobile-mode .title {
  margin: 0 auto 18px auto;
  font-size: 20px;
  line-height: 1.4;
  color: #505050;
}

.mobile-mode :deep(.el-form-item) {
  margin-bottom: 14px;
}

.mobile-mode .login-form .el-input {
  height: 42px;
}

.mobile-mode .login-form .el-input input {
  height: 42px;
}

.mobile-mode .login-form .input-icon {
  height: 41px;
}

.mobile-mode .captcha-wrap {
  gap: 8px;
}

.mobile-mode .login-code {
  width: 92px;
  min-width: 92px;
  height: 42px;
  border-radius: 8px;
  border: 1px solid #dcdfe6;
  background: #f5f7fa;
}

.mobile-mode .login-code-img {
  height: 42px;
}

.mobile-mode .login-options {
  margin: 0 0 18px 0;
}

.mobile-mode .login-btn {
  width: 100%;
  height: 42px;
  border-radius: 8px;
}

@media (max-width: 480px) {
  .mobile-mode {
    padding: 12px;
  }

  .mobile-mode .login-form {
    max-width: 100%;
    padding: 20px 14px 14px 14px;
  }

  .mobile-mode .title {
    font-size: 18px;
    margin-bottom: 16px;
  }

  .mobile-mode .login-code {
    width: 88px;
    min-width: 88px;
  }
}

@media (max-width: 360px) {
  .mobile-mode .login-form {
    padding: 16px 12px 12px 12px;
  }

  .mobile-mode .title {
    font-size: 17px;
  }

  .mobile-mode .captcha-wrap {
    gap: 6px;
  }

  .mobile-mode .login-code {
    width: 82px;
    min-width: 82px;
  }
}
</style>
