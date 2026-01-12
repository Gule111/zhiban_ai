<template>
  <div class="home-container">
    <!-- 动态背景 -->
    <div class="bg-gradient"></div>
    <div class="bg-orbs">
      <div class="orb orb-1"></div>
      <div class="orb orb-2"></div>
      <div class="orb orb-3"></div>
    </div>

    <!-- 主内容区 -->
    <div class="content">
      <!-- 头部 -->
      <header class="header">
        <div class="logo">
          <span class="logo-icon">✨</span>
          <span class="logo-text">智办 AI</span>
        </div>
        <div class="user-info" @click="showUserMenu = !showUserMenu">
          <div class="avatar">{{ username?.charAt(0)?.toUpperCase() || 'U' }}</div>
          <span class="username">{{ username || '用户' }}</span>
          <el-icon><ArrowDown /></el-icon>
          
          <Transition name="fade">
            <div v-if="showUserMenu" class="user-menu">
              <div class="menu-item" @click="logout">
                <el-icon><SwitchButton /></el-icon>
                <span>退出登录</span>
              </div>
            </div>
          </Transition>
        </div>
      </header>

      <!-- 欢迎语 -->
      <div class="welcome-section">
        <h1 class="title">
          <span class="greeting">{{ greeting }}</span>
          <span class="highlight">智能办公</span>从这里开始
        </h1>
        <p class="subtitle">AI 驱动的下一代办公助手，让工作更高效、更智能</p>
      </div>

      <!-- 功能卡片 -->
      <div class="features-grid">
        <div 
          v-for="(feature, index) in features" 
          :key="feature.path"
          class="feature-card"
          :style="{ '--delay': index * 0.1 + 's' }"
          @click="navigateTo(feature.path)"
        >
          <div class="card-glow" :style="{ background: feature.gradient }"></div>
          <div class="card-content">
            <div class="icon-wrapper" :style="{ background: feature.gradient }">
              <span class="icon">{{ feature.icon }}</span>
            </div>
            <h3 class="card-title">{{ feature.title }}</h3>
            <p class="card-desc">{{ feature.description }}</p>
            <div class="card-arrow">
              <el-icon><ArrowRight /></el-icon>
            </div>
          </div>
        </div>
      </div>

      <!-- 快捷统计 -->
      <div class="stats-bar">
        <div class="stat-item">
          <span class="stat-value">{{ stats.conversations }}</span>
          <span class="stat-label">对话次数</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <span class="stat-value">{{ stats.documents }}</span>
          <span class="stat-label">处理文档</span>
        </div>
        <div class="stat-divider"></div>
        <div class="stat-item">
          <span class="stat-value">{{ stats.todos }}</span>
          <span class="stat-label">待办事项</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowDown, ArrowRight, SwitchButton } from '@element-plus/icons-vue'
import request from '@/utils/request'

const router = useRouter()
const showUserMenu = ref(false)
const username = ref(localStorage.getItem('username') || '')

const stats = ref({
  conversations: 0,
  documents: 0,
  todos: 0
})

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '夜深了，'
  if (hour < 9) return '早上好，'
  if (hour < 12) return '上午好，'
  if (hour < 14) return '中午好，'
  if (hour < 18) return '下午好，'
  if (hour < 22) return '晚上好，'
  return '夜深了，'
})

const features = [
  {
    title: '智能对话',
    description: 'AI 智能问答，解决各类问题',
    icon: '💬',
    path: '/main/chat',
    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    title: '知识库',
    description: '构建专属知识库，智能检索',
    icon: '📚',
    path: '/main/knowledge',
    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
  },
  {
    title: '文档助手',
    description: '一键生成、翻译、润色文档',
    icon: '📝',
    path: '/main/assistant',
    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  },
  {
    title: '网页抓取',
    description: '智能提取网页内容并分析',
    icon: '🌐',
    path: '/main/fetcher',
    gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)'
  },
  {
    title: '待办事项',
    description: '高效管理日程与任务',
    icon: '✅',
    path: '/main/todo',
    gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
  }
]

const navigateTo = (path: string) => {
  router.push(path)
}

const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('username')
  router.push('/login')
}

const fetchStats = async () => {
  try {
    // 获取待办事项数量
    const todoRes = await request.get('/todos')
    if (todoRes.data?.data) {
      stats.value.todos = todoRes.data.data.filter((t: any) => t.status === 'PENDING').length
    }
  } catch (e) {
    // 忽略错误
  }
}

onMounted(() => {
  fetchStats()
  // 点击其他地方关闭菜单
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement
    if (!target.closest('.user-info')) {
      showUserMenu.value = false
    }
  })
})
</script>

<style scoped lang="scss">
.home-container {
  min-height: 100vh;
  position: relative;
  overflow: hidden;
  background: #0a0a0f;
}

// 动态背景
.bg-gradient {
  position: absolute;
  inset: 0;
  background: 
    radial-gradient(ellipse at 20% 20%, rgba(120, 119, 198, 0.15) 0%, transparent 50%),
    radial-gradient(ellipse at 80% 80%, rgba(255, 119, 198, 0.1) 0%, transparent 50%),
    radial-gradient(ellipse at 50% 50%, rgba(59, 130, 246, 0.08) 0%, transparent 70%);
}

.bg-orbs {
  position: absolute;
  inset: 0;
  overflow: hidden;
  
  .orb {
    position: absolute;
    border-radius: 50%;
    filter: blur(80px);
    animation: float 20s ease-in-out infinite;
    
    &.orb-1 {
      width: 600px;
      height: 600px;
      background: rgba(139, 92, 246, 0.15);
      top: -200px;
      left: -100px;
      animation-delay: 0s;
    }
    
    &.orb-2 {
      width: 500px;
      height: 500px;
      background: rgba(236, 72, 153, 0.12);
      bottom: -150px;
      right: -100px;
      animation-delay: -7s;
    }
    
    &.orb-3 {
      width: 400px;
      height: 400px;
      background: rgba(59, 130, 246, 0.1);
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      animation-delay: -14s;
    }
  }
}

@keyframes float {
  0%, 100% {
    transform: translate(0, 0) scale(1);
  }
  25% {
    transform: translate(30px, -30px) scale(1.05);
  }
  50% {
    transform: translate(-20px, 20px) scale(0.95);
  }
  75% {
    transform: translate(-30px, -20px) scale(1.02);
  }
}

// 主内容
.content {
  position: relative;
  z-index: 1;
  max-width: 1200px;
  margin: 0 auto;
  padding: 40px;
}

// 头部
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 80px;
  
  .logo {
    display: flex;
    align-items: center;
    gap: 12px;
    
    .logo-icon {
      font-size: 32px;
    }
    
    .logo-text {
      font-size: 24px;
      font-weight: 700;
      background: linear-gradient(135deg, #fff 0%, rgba(255, 255, 255, 0.7) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      letter-spacing: -0.5px;
    }
  }
  
  .user-info {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 16px 8px 8px;
    background: rgba(255, 255, 255, 0.08);
    backdrop-filter: blur(20px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: 50px;
    cursor: pointer;
    transition: all 0.3s;
    position: relative;
    
    &:hover {
      background: rgba(255, 255, 255, 0.12);
      border-color: rgba(255, 255, 255, 0.15);
    }
    
    .avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      font-size: 14px;
    }
    
    .username {
      color: rgba(255, 255, 255, 0.9);
      font-size: 14px;
      font-weight: 500;
    }
    
    .el-icon {
      color: rgba(255, 255, 255, 0.5);
      font-size: 12px;
    }
    
    .user-menu {
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      min-width: 160px;
      background: rgba(30, 30, 40, 0.95);
      backdrop-filter: blur(20px);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      padding: 8px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.4);
      
      .menu-item {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 16px;
        border-radius: 10px;
        color: rgba(255, 255, 255, 0.8);
        font-size: 14px;
        transition: all 0.2s;
        
        &:hover {
          background: rgba(255, 255, 255, 0.1);
          color: white;
        }
        
        .el-icon {
          font-size: 18px;
          color: inherit;
        }
      }
    }
  }
}

// 欢迎语
.welcome-section {
  text-align: center;
  margin-bottom: 80px;
  
  .title {
    font-size: 56px;
    font-weight: 700;
    line-height: 1.2;
    margin-bottom: 20px;
    letter-spacing: -2px;
    color: white;
    
    .greeting {
      display: block;
      font-size: 24px;
      font-weight: 500;
      color: rgba(255, 255, 255, 0.6);
      letter-spacing: 0;
      margin-bottom: 8px;
    }
    
    .highlight {
      background: linear-gradient(135deg, #667eea 0%, #f093fb 50%, #f5576c 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-size: 200% 200%;
      animation: gradient-shift 5s ease infinite;
    }
  }
  
  .subtitle {
    font-size: 18px;
    color: rgba(255, 255, 255, 0.5);
    font-weight: 400;
    max-width: 500px;
    margin: 0 auto;
  }
}

@keyframes gradient-shift {
  0%, 100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}

// 功能卡片
.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 24px;
  margin-bottom: 60px;
}

.feature-card {
  position: relative;
  padding: 32px 28px;
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 24px;
  cursor: pointer;
  overflow: hidden;
  transition: all 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  animation: card-in 0.6s ease backwards;
  animation-delay: var(--delay);
  
  &:hover {
    transform: translateY(-8px) scale(1.02);
    border-color: rgba(255, 255, 255, 0.15);
    
    .card-glow {
      opacity: 0.15;
    }
    
    .card-arrow {
      opacity: 1;
      transform: translateX(0);
    }
    
    .icon-wrapper {
      transform: scale(1.1) rotate(5deg);
    }
  }
  
  .card-glow {
    position: absolute;
    inset: -50%;
    opacity: 0;
    transition: opacity 0.4s;
    filter: blur(60px);
  }
  
  .card-content {
    position: relative;
    z-index: 1;
  }
  
  .icon-wrapper {
    width: 56px;
    height: 56px;
    border-radius: 16px;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 20px;
    transition: transform 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
    
    .icon {
      font-size: 28px;
    }
  }
  
  .card-title {
    font-size: 20px;
    font-weight: 600;
    color: white;
    margin-bottom: 8px;
    letter-spacing: -0.3px;
  }
  
  .card-desc {
    font-size: 14px;
    color: rgba(255, 255, 255, 0.5);
    line-height: 1.5;
  }
  
  .card-arrow {
    position: absolute;
    top: 32px;
    right: 28px;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.1);
    display: flex;
    align-items: center;
    justify-content: center;
    opacity: 0;
    transform: translateX(-10px);
    transition: all 0.3s;
    
    .el-icon {
      color: white;
      font-size: 14px;
    }
  }
}

@keyframes card-in {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

// 统计栏
.stats-bar {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 48px;
  padding: 32px 48px;
  background: rgba(255, 255, 255, 0.03);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 20px;
  
  .stat-item {
    text-align: center;
    
    .stat-value {
      display: block;
      font-size: 32px;
      font-weight: 700;
      color: white;
      margin-bottom: 4px;
      letter-spacing: -1px;
    }
    
    .stat-label {
      font-size: 13px;
      color: rgba(255, 255, 255, 0.4);
    }
  }
  
  .stat-divider {
    width: 1px;
    height: 40px;
    background: rgba(255, 255, 255, 0.1);
  }
}

// 动画
.fade-enter-active,
.fade-leave-active {
  transition: all 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

// 响应式
@media (max-width: 768px) {
  .content {
    padding: 24px;
  }
  
  .header {
    margin-bottom: 48px;
  }
  
  .welcome-section {
    margin-bottom: 48px;
    
    .title {
      font-size: 36px;
      
      .greeting {
        font-size: 18px;
      }
    }
    
    .subtitle {
      font-size: 15px;
    }
  }
  
  .features-grid {
    grid-template-columns: 1fr;
  }
  
  .stats-bar {
    flex-wrap: wrap;
    gap: 24px;
    
    .stat-divider {
      display: none;
    }
  }
}
</style>

