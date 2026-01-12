<template>
  <el-container class="layout-container">
    <el-aside width="220px" class="sidebar">
      <div class="logo" @click="goHome">
        <el-icon><ChatDotRound /></el-icon>
        <span>智办 AI</span>
      </div>
      <el-menu
        :default-active="route.path"
        router
        background-color="#1e1e2d"
        text-color="#a2a3b7"
        active-text-color="#fff"
      >
        <el-menu-item index="/home" class="home-item">
          <el-icon><HomeFilled /></el-icon>
          <span>主页</span>
        </el-menu-item>
        <el-menu-item index="/main/chat">
          <el-icon><ChatLineRound /></el-icon>
          <span>智能对话</span>
        </el-menu-item>
        <el-menu-item index="/main/knowledge">
          <el-icon><FolderOpened /></el-icon>
          <span>知识库</span>
        </el-menu-item>
        <el-menu-item index="/main/assistant">
          <el-icon><Document /></el-icon>
          <span>文档助手</span>
        </el-menu-item>
        <el-menu-item index="/main/fetcher">
          <el-icon><Link /></el-icon>
          <span>网页抓取</span>
        </el-menu-item>
        <el-menu-item index="/main/todo">
          <el-icon><List /></el-icon>
          <span>待办事项</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-main class="main-content">
      <router-view />
    </el-main>
  </el-container>
</template>

<script setup lang="ts">
import { useRoute, useRouter } from 'vue-router'
import { ChatDotRound, ChatLineRound, FolderOpened, Document, Link, List, HomeFilled } from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()

const goHome = () => {
  router.push('/home')
}
</script>

<style scoped lang="scss">
.layout-container {
  height: 100vh;
}

.sidebar {
  background: #1e1e2d;

  .logo {
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    color: #fff;
    font-size: 20px;
    font-weight: bold;
    cursor: pointer;
    transition: opacity 0.2s;

    &:hover {
      opacity: 0.85;
    }

    .el-icon {
      font-size: 28px;
      color: #409eff;
    }
  }

  .el-menu {
    border-right: none;
  }

  .home-item {
    margin-bottom: 8px;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  }
}

.main-content {
  background: #f5f7fa;
  padding: 0;
}
</style>







