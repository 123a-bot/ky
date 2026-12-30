<script setup lang="ts">
import { ref } from 'vue'
import { registerAccount } from '../auth'
import AuthShell from '../components/AuthShell.vue'

const emit = defineEmits<{
  (event: 'success'): void
  (event: 'login'): void
  (event: 'home'): void
}>()

const username = ref('')
const password = ref('')
const confirmPassword = ref('')
const error = ref('')

function submit(): void {
  const result = registerAccount(username.value, password.value, confirmPassword.value)
  if (!result.ok) {
    error.value = result.message
    return
  }
  error.value = ''
  emit('success')
}
</script>

<template>
  <AuthShell title="注册" @home="emit('home')">
    <form class="auth-form" novalidate @submit.prevent="submit">
      <label class="auth-field">
        <span>用户名</span>
        <input
          v-model="username"
          type="text"
          name="username"
          autocomplete="username"
          placeholder="2～12 个字符"
          @input="error = ''"
        />
      </label>

      <label class="auth-field">
        <span>密码</span>
        <input
          v-model="password"
          type="password"
          name="password"
          autocomplete="new-password"
          placeholder="至少 6 位"
          @input="error = ''"
        />
      </label>

      <label class="auth-field">
        <span>确认密码</span>
        <input
          v-model="confirmPassword"
          type="password"
          name="confirmPassword"
          autocomplete="new-password"
          placeholder="再输入一次密码"
          @input="error = ''"
        />
      </label>

      <p class="auth-error" role="alert">{{ error }}</p>

      <button class="btn btn-primary auth-submit" type="submit">注册</button>
    </form>

    <p class="auth-switch">
      已有账号？
      <button type="button" @click="emit('login')">去登录</button>
    </p>
  </AuthShell>
</template>
