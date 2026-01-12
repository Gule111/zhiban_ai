<template>
  <div class="login-page">
    <!-- 背景动效 -->
    <div class="bg-gradient"></div>
    <div class="bg-orbs">
      <div class="orb orb-1"></div>
      <div class="orb orb-2"></div>
      <div class="orb orb-3"></div>
    </div>

    <!-- 登录卡片 -->
    <div class="login-card">
      <div class="logo-section">
        <div class="logo-icon">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <h1 class="logo-text">智办 AI</h1>
        <p class="logo-subtitle">智能办公，从此不同</p>
      </div>

      <form class="login-form" @submit.prevent="handleLogin">
        <div class="input-group">
          <label for="username">用户名</label>
          <div class="input-wrapper">
            <input 
              id="username"
              v-model="form.username" 
              type="text" 
              placeholder="请输入用户名"
              autocomplete="username"
            />
          </div>
        </div>

        <div class="input-group">
          <label for="password">密码</label>
          <div class="input-wrapper">
            <input 
              id="password"
              v-model="form.password" 
              type="password" 
              placeholder="请输入密码"
              autocomplete="current-password"
            />
          </div>
        </div>

        <button type="submit" class="login-btn" :disabled="loading">
          <span v-if="!loading">登录</span>
          <span v-else class="loading-dots">
            <i></i><i></i><i></i>
          </span>
        </button>
      </form>

      <div class="login-footer">
        <router-link to="/forgot-password">忘记密码？</router-link>
        <span class="divider">·</span>
        <router-link to="/register">创建账户</router-link>
      </div>
    </div>

    <!-- 底部信息 -->
    <div class="page-footer">
      <p>© 2024 智办 AI. 让办公更智能.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import axios from 'axios'

const router = useRouter()
const loading = ref(false)
const form = ref({ username: '', password: '' })

// API 基础地址
const API_BASE_URL = 'http://localhost:8080/api'

const handleLogin = async () => {
  if (!form.value.username || !form.value.password) {
    ElMessage.warning('请输入用户名和密码')
    return
  }

  loading.value = true

  try {
    // 调用后端 API 进行登录
    const response = await axios.post(`${API_BASE_URL}/auth/login`, {
      username: form.value.username,
      password: form.value.password
    })

    if (response.data.code === 200) {
      // 保存 token 和用户信息到 localStorage
      const { token, userId, username, email, avatar, role } = response.data.data
      localStorage.setItem('token', token)
      localStorage.setItem('userId', userId)
      localStorage.setItem('username', username)
      localStorage.setItem('email', email || '')
      localStorage.setItem('avatar', avatar || '')
      localStorage.setItem('role', role || '')

      ElMessage.success('登录成功')
      router.push('/home')
    } else {
      ElMessage.error(response.data.message || '登录失败')
    }
  } catch (error: any) {
    console.error('登录失败:', error)
    const errorMsg = error.response?.data?.message || '登录失败，请稍后重试'
    ElMessage.error(errorMsg)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.login-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  background:
    linear-gradient(180deg, #f5f7fa 0%, #c3cfe2 100%);
}

/* 背景渐变 - 苹果风格的柔和渐变 */
.bg-gradient {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 10% 10%, rgba(147, 197, 253, 0.15) 0%, transparent 50%),
    radial-gradient(ellipse at 90% 90%, rgba(196, 181, 253, 0.12) 0%, transparent 50%),
    radial-gradient(ellipse at 50% 50%, rgba(167, 243, 208, 0.08) 0%, transparent 50%);
}

/* 背景光球 - 更柔和的颜色 */
.bg-orbs {
  position: absolute;
  inset: 0;
  overflow: hidden;
  pointer-events: none;
}

.orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(100px);
  animation: float 25s ease-in-out infinite;
  opacity: 0.6;
}

.orb-1 {
  width: 700px;
  height: 700px;
  background: linear-gradient(135deg, rgba(147, 197, 253, 0.3), rgba(196, 181, 253, 0.2));
  top: -250px;
  left: -250px;
  animation-delay: 0s;
}

.orb-2 {
  width: 600px;
  height: 600px;
  background: linear-gradient(135deg, rgba(196, 181, 253, 0.25), rgba(251, 207, 232, 0.2));
  bottom: -200px;
  right: -200px;
  animation-delay: -8s;
}

.orb-3 {
  width: 500px;
  height: 500px;
  background: linear-gradient(135deg, rgba(167, 243, 208, 0.2), rgba(147, 197, 253, 0.15));
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  animation-delay: -16s;
}

@keyframes float {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  25% {
    transform: translate(40px, -40px) scale(1.08);
  }
  50% {
    transform: translate(-30px, 30px) scale(0.92);
  }
  75% {
    transform: translate(-40px, -30px) scale(1.05);
  }
}

/* 登录卡片 - 苹果风格毛玻璃 */
.login-card {
  position: relative;
  width: 100%;
  max-width: 440px;
  padding: 56px 48px;
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: saturate(180%) blur(40px);
  -webkit-backdrop-filter: saturate(180%) blur(40px);
  border-radius: 28px;
  border: 1px solid rgba(255, 255, 255, 0.8);
  box-shadow:
    0 8px 32px rgba(0, 0, 0, 0.08),
    0 1px 2px rgba(0, 0, 0, 0.04),
    inset 0 1px 0 rgba(255, 255, 255, 0.9),
    inset 0 -1px 0 rgba(255, 255, 255, 0.5);
  animation: cardAppear 1s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 28px;
    padding: 1px;
    background: linear-gradient(180deg,
      rgba(255, 255, 255, 0.8) 0%,
      rgba(255, 255, 255, 0.2) 100%);
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    pointer-events: none;
  }
}

@keyframes cardAppear {
  from {
    opacity: 0;
    transform: translateY(40px) scale(0.94);
    filter: blur(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
    filter: blur(0);
  }
}

/* Logo 区域 */
.logo-section {
  text-align: center;
  margin-bottom: 44px;
}

.logo-icon {
  width: 72px;
  height: 72px;
  margin: 0 auto 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 20px;
  color: white;
  box-shadow:
    0 8px 24px rgba(102, 126, 234, 0.3),
    0 2px 8px rgba(102, 126, 234, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);

  svg {
    width: 36px;
    height: 36px;
    filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1));
  }
}

.logo-text {
  font-size: 32px;
  font-weight: 600;
  color: #1d1d1f;
  letter-spacing: -0.8px;
  margin-bottom: 8px;
  background: linear-gradient(135deg, #1d1d1f 0%, #424245 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.logo-subtitle {
  font-size: 15px;
  color: #86868b;
  font-weight: 400;
  letter-spacing: -0.2px;
}

/* 表单样式 */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 10px;

  label {
    font-size: 13px;
    font-weight: 500;
    color: #1d1d1f;
    padding-left: 6px;
    letter-spacing: -0.1px;
  }
}

.input-wrapper {
  position: relative;

  input {
    width: 100%;
    height: 54px;
    padding: 0 20px;
    font-size: 16px;
    color: #1d1d1f;
    background: rgba(255, 255, 255, 0.85);
    border: 1px solid rgba(0, 0, 0, 0.08);
    border-radius: 12px;
    outline: none;
    transition: all 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94);
    box-shadow:
      0 1px 2px rgba(0, 0, 0, 0.04),
      inset 0 1px 0 rgba(255, 255, 255, 0.9);

    &::placeholder {
      color: #86868b;
    }

    &:hover {
      border-color: rgba(0, 0, 0, 0.12);
      background: rgba(255, 255, 255, 0.95);
    }

    &:focus {
      border-color: rgba(0, 122, 255, 0.5);
      background: rgba(255, 255, 255, 1);
      box-shadow:
        0 0 0 4px rgba(0, 122, 255, 0.08),
        0 1px 2px rgba(0, 0, 0, 0.04),
        inset 0 1px 0 rgba(255, 255, 255, 1);
    }
  }
}

/* 登录按钮 - 苹果风格 */
.login-btn {
  height: 54px;
  margin-top: 12px;
  font-size: 17px;
  font-weight: 500;
  color: white;
  background: linear-gradient(180deg, #007aff 0%, #0051d5 100%);
  border: none;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  box-shadow:
    0 4px 16px rgba(0, 122, 255, 0.3),
    0 1px 2px rgba(0, 0, 0, 0.1),
    inset 0 1px 0 rgba(255, 255, 255, 0.2);
  letter-spacing: -0.2px;

  &:hover:not(:disabled) {
    transform: translateY(-1px);
    box-shadow:
      0 6px 20px rgba(0, 122, 255, 0.35),
      0 2px 4px rgba(0, 0, 0, 0.12),
      inset 0 1px 0 rgba(255, 255, 255, 0.25);
    background: linear-gradient(180deg, #0077ed 0%, #004ec5 100%);
  }

  &:active:not(:disabled) {
    transform: translateY(0);
    box-shadow:
      0 2px 8px rgba(0, 122, 255, 0.25),
      0 1px 2px rgba(0, 0, 0, 0.08),
      inset 0 1px 0 rgba(255, 255, 255, 0.15);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

/* 加载动画 */
.loading-dots {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;

  i {
    width: 7px;
    height: 7px;
    background: white;
    border-radius: 50%;
    animation: dotPulse 1.4s ease-in-out infinite;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);

    &:nth-child(2) {
      animation-delay: 0.2s;
    }

    &:nth-child(3) {
      animation-delay: 0.4s;
    }
  }
}

@keyframes dotPulse {
  0%, 80%, 100% {
    transform: scale(0.6);
    opacity: 0.5;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

/* 底部链接 */
.login-footer {
  margin-top: 32px;
  text-align: center;
  font-size: 13px;

  a {
    color: #007aff;
    text-decoration: none;
    font-weight: 400;
    transition: opacity 0.2s ease;
    letter-spacing: -0.1px;

    &:hover {
      opacity: 0.7;
    }
  }

  .divider {
    margin: 0 12px;
    color: #d2d2d7;
  }
}

/* 页面底部 */
.page-footer {
  position: absolute;
  bottom: 28px;
  text-align: center;

  p {
    font-size: 12px;
    color: rgba(29, 29, 31, 0.5);
    font-weight: 400;
    letter-spacing: -0.1px;
  }
}

/* 响应式 */
@media (max-width: 480px) {
  .login-card {
    margin: 20px;
    padding: 44px 32px;
  }

  .logo-text {
    font-size: 28px;
  }
}
</style>
