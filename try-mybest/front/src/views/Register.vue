<template>
  <div class="register-page">
    <!-- 背景动效 -->
    <div class="bg-gradient"></div>
    <div class="bg-orbs">
      <div class="orb orb-1"></div>
      <div class="orb orb-2"></div>
      <div class="orb orb-3"></div>
    </div>

    <!-- 注册卡片 -->
    <div class="register-card">
      <div class="logo-section">
        <div class="logo-icon">
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M2 17L12 22L22 17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M2 12L12 17L22 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <h1 class="logo-text">创建账户</h1>
        <p class="logo-subtitle">加入智办 AI，开启智能办公之旅</p>
      </div>

      <form class="register-form" @submit.prevent="handleRegister">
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
          <label for="email">邮箱</label>
          <div class="input-wrapper">
            <input
              id="email"
              v-model="form.email"
              type="email"
              placeholder="请输入邮箱地址"
              autocomplete="email"
            />
          </div>
        </div>

        <div class="input-group">
          <label for="code">验证码</label>
          <div class="input-wrapper code-wrapper">
            <input
              id="code"
              v-model="form.code"
              type="text"
              placeholder="请输入邮箱验证码"
              autocomplete="off"
            />
            <button
              type="button"
              class="code-btn"
              :disabled="codeSending || countdown > 0"
              @click="sendVerificationCode"
            >
              {{ countdown > 0 ? `${countdown}秒后重试` : '发送验证码' }}
            </button>
          </div>
        </div>

        <div class="input-group">
          <label for="password">密码</label>
          <div class="input-wrapper">
            <input
              id="password"
              v-model="form.password"
              type="password"
              placeholder="请输入密码（至少6位）"
              autocomplete="new-password"
            />
          </div>
        </div>

        <div class="input-group">
          <label for="confirmPassword">确认密码</label>
          <div class="input-wrapper">
            <input
              id="confirmPassword"
              v-model="form.confirmPassword"
              type="password"
              placeholder="请再次输入密码"
              autocomplete="new-password"
            />
          </div>
        </div>

        <button type="submit" class="register-btn" :disabled="loading">
          <span v-if="!loading">注册</span>
          <span v-else class="loading-dots">
            <i></i><i></i><i></i>
          </span>
        </button>
      </form>

      <div class="register-footer">
        <span>已有账户？</span>
        <router-link to="/login">立即登录</router-link>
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
const codeSending = ref(false)
const countdown = ref(0)
const form = ref({
  username: '',
  email: '',
  code: '',
  password: '',
  confirmPassword: ''
})

// API 基础地址
const API_BASE_URL = 'http://localhost:8080/api'

// 发送验证码到邮箱
const sendVerificationCode = async () => {
  if (!form.value.email) {
    ElMessage.warning('请先输入邮箱地址')
    return
  }

  // 简单的邮箱格式验证
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(form.value.email)) {
    ElMessage.error('请输入有效的邮箱地址')
    return
  }

  codeSending.value = true

  try {
    // 调用后端 API 发送验证码
    const response = await axios.post(`${API_BASE_URL}/auth/send-code`, {
      email: form.value.email
    })

    if (response.data.code === 200) {
      ElMessage.success(response.data.message || '验证码已发送到您的邮箱，请查收')
      
      // 开始倒计时
      countdown.value = 60
      const timer = setInterval(() => {
        countdown.value--
        if (countdown.value <= 0) {
          clearInterval(timer)
        }
      }, 1000)
    } else {
      ElMessage.error(response.data.message || '验证码发送失败')
    }
  } catch (error: any) {
    console.error('发送验证码失败:', error)
    const errorMsg = error.response?.data?.message || '验证码发送失败，请稍后重试'
    ElMessage.error(errorMsg)
  } finally {
    codeSending.value = false
  }
}

const handleRegister = async () => {
  // 表单验证
  if (!form.value.username) {
    ElMessage.warning('请输入用户名')
    return
  }

  if (form.value.username.length < 3 || form.value.username.length > 20) {
    ElMessage.warning('用户名长度需在3-20个字符之间')
    return
  }

  if (!form.value.email) {
    ElMessage.warning('请输入邮箱地址')
    return
  }

  if (!form.value.code) {
    ElMessage.warning('请输入验证码')
    return
  }

  if (form.value.code.length !== 6) {
    ElMessage.warning('验证码为6位数字')
    return
  }

  if (!form.value.password) {
    ElMessage.warning('请输入密码')
    return
  }

  if (form.value.password.length < 6) {
    ElMessage.warning('密码至少需要6位')
    return
  }

  if (form.value.password !== form.value.confirmPassword) {
    ElMessage.error('两次输入的密码不一致')
    return
  }

  loading.value = true

  try {
    // 调用后端 API 进行注册
    const response = await axios.post(`${API_BASE_URL}/auth/register`, {
      username: form.value.username,
      email: form.value.email,
      code: form.value.code,
      password: form.value.password
    })

    if (response.data.code === 200) {
      ElMessage.success('注册成功！即将跳转到登录页面')
      
      // 延迟跳转到登录页面
      setTimeout(() => {
        router.push('/login')
      }, 1500)
    } else {
      ElMessage.error(response.data.message || '注册失败')
    }
  } catch (error: any) {
    console.error('注册失败:', error)
    const errorMsg = error.response?.data?.message || '注册失败，请稍后重试'
    ElMessage.error(errorMsg)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.register-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  background: linear-gradient(180deg, #f5f7fa 0%, #c3cfe2 100%);
}

/* 背景渐变 */
.bg-gradient {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 10% 10%, rgba(147, 197, 253, 0.15) 0%, transparent 50%),
    radial-gradient(ellipse at 90% 90%, rgba(196, 181, 253, 0.12) 0%, transparent 50%),
    radial-gradient(ellipse at 50% 50%, rgba(167, 243, 208, 0.08) 0%, transparent 50%);
}

/* 背景光球 */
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

/* 注册卡片 */
.register-card {
  position: relative;
  width: 100%;
  max-width: 480px;
  padding: 48px 48px 40px;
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
  max-height: 90vh;
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.15);
    border-radius: 3px;
  }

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
  margin-bottom: 36px;
}

.logo-icon {
  width: 64px;
  height: 64px;
  margin: 0 auto 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 18px;
  color: white;
  box-shadow:
    0 8px 24px rgba(102, 126, 234, 0.3),
    0 2px 8px rgba(102, 126, 234, 0.2),
    inset 0 1px 0 rgba(255, 255, 255, 0.3);

  svg {
    width: 32px;
    height: 32px;
    filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1));
  }
}

.logo-text {
  font-size: 28px;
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
  font-size: 14px;
  color: #86868b;
  font-weight: 400;
  letter-spacing: -0.2px;
}

/* 表单样式 */
.register-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.input-group {
  display: flex;
  flex-direction: column;
  gap: 8px;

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
    height: 48px;
    padding: 0 18px;
    font-size: 15px;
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

.code-wrapper {
  display: flex;
  gap: 10px;

  input {
    flex: 1;
  }

  .code-btn {
    height: 48px;
    padding: 0 20px;
    font-size: 14px;
    font-weight: 500;
    color: #007aff;
    background: rgba(0, 122, 255, 0.1);
    border: 1px solid rgba(0, 122, 255, 0.2);
    border-radius: 12px;
    cursor: pointer;
    transition: all 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94);
    white-space: nowrap;
    letter-spacing: -0.2px;

    &:hover:not(:disabled) {
      background: rgba(0, 122, 255, 0.15);
      border-color: rgba(0, 122, 255, 0.3);
    }

    &:active:not(:disabled) {
      transform: scale(0.98);
    }

    &:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  }
}

/* 注册按钮 */
.register-btn {
  height: 50px;
  margin-top: 8px;
  font-size: 16px;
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
.register-footer {
  margin-top: 24px;
  text-align: center;
  font-size: 13px;
  color: #86868b;

  span {
    margin-right: 8px;
  }

  a {
    color: #007aff;
    text-decoration: none;
    font-weight: 500;
    transition: opacity 0.2s ease;
    letter-spacing: -0.1px;

    &:hover {
      opacity: 0.7;
    }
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
  .register-card {
    margin: 20px;
    padding: 36px 28px 32px;
  }
}
</style>
