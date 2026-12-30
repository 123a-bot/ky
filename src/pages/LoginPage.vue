<script setup lang="ts">
import { ref } from 'vue'
import { loginAccount } from '../auth'
import AuthShell from '../components/AuthShell.vue'

const emit = defineEmits<{
  (event: 'success'): void
  (event: 'register'): void
  (event: 'home'): void
}>()

const username = ref('')
const password = ref('')
const error = ref('')

function submit(): void {
  const result = loginAccount(username.value, password.value)
  if (!result.ok) {
    error.value = result.message
    return
  }
  error.value = ''
  emit('success')
}
</script>

<template>
  <AuthShell title="登录" @home="emit('home')">
    <form class="auth-form" novalidate @submit.prevent="submit">
      <label class="auth-field">
        <span>用户名</span>
        <input
          v-model="username"
          type="text"
          name="username"
          autocomplete="username"
          placeholder="请输入用户名"
          @input="error = ''"
        />
      </label>

      <label class="auth-field">
        <span>密码</span>
        <input
          v-model="password"
          type="password"
          name="password"
          autocomplete="current-password"
          placeholder="请输入密码"
          @input="error = ''"
        />
      </label>

      <p class="auth-error" role="alert">{{ error }}</p>

      <button class="btn btn-primary auth-submit" type="submit">登录</button>
    </form>

    <p class="auth-switch">
      还没有账号？
      <button type="button" @click="emit('register')">去注册</button>
    </p>
  </AuthShell>
</template>
