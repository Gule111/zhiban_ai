<template>
  <div class="fetcher-container">
    <h2>网页抓取助手</h2>
    <p class="subtitle">输入网址，智能抓取并分析网页内容</p>

    <!-- 输入区域 -->
    <div class="input-section">
      <div class="url-input-wrapper">
        <el-input
          v-model="url"
          placeholder="请输入要抓取的网页地址，例如：https://example.com"
          size="large"
          clearable
          @keyup.enter="handleFetch"
        >
          <template #prefix>
            <el-icon><Link /></el-icon>
          </template>
        </el-input>
      </div>

      <div class="question-input-wrapper">
        <el-input
          v-model="question"
          type="textarea"
          :rows="3"
          placeholder="（可选）输入您想了解的问题，AI 将根据网页内容回答..."
        />
      </div>

      <div class="action-buttons">
        <el-button type="primary" size="large" @click="handleFetch" :loading="loading" :disabled="!url.trim()">
          <el-icon v-if="!loading"><Search /></el-icon>
          {{ loading ? '正在分析...' : '抓取并分析' }}
        </el-button>
        <el-button size="large" @click="handleClear" :disabled="loading">
          <el-icon><Delete /></el-icon>
          清空
        </el-button>
      </div>
    </div>

    <!-- 结果区域 -->
    <div v-if="result" class="result-section">
      <div class="result-header">
        <h3>
          <el-icon><Document /></el-icon>
          分析结果
        </h3>
        <el-button text @click="copyResult">
          <el-icon><CopyDocument /></el-icon>
          复制
        </el-button>
      </div>
      <div class="result-content">
        <div class="result-text">{{ result }}</div>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-section">
      <div class="loading-animation">
        <div class="dot"></div>
        <div class="dot"></div>
        <div class="dot"></div>
      </div>
      <p>正在抓取网页并分析内容，请稍候...</p>
    </div>

    <!-- 错误提示 -->
    <div v-if="error" class="error-section">
      <el-icon><WarningFilled /></el-icon>
      <span>{{ error }}</span>
    </div>

    <!-- 使用说明 -->
    <div class="tips-section">
      <h4>使用说明</h4>
      <ul>
        <li>支持抓取大部分公开网页内容</li>
        <li>输入问题可以针对性地获取网页中的特定信息</li>
        <li>不输入问题则自动生成网页内容摘要</li>
        <li>抓取过程可能需要几秒到几十秒，请耐心等待</li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import axios from 'axios'
import { ElMessage } from 'element-plus'
import { Link, Search, Delete, Document, CopyDocument, WarningFilled } from '@element-plus/icons-vue'

const url = ref('')
const question = ref('')
const result = ref('')
const loading = ref(false)
const error = ref('')

// API 基础地址
const API_BASE_URL = 'http://localhost:8080/api'

const handleFetch = async () => {
  if (!url.value.trim()) {
    ElMessage.warning('请输入网页地址')
    return
  }

  // 简单的 URL 格式验证
  if (!url.value.startsWith('http://') && !url.value.startsWith('https://')) {
    ElMessage.warning('请输入有效的网址（以 http:// 或 https:// 开头）')
    return
  }

  loading.value = true
  error.value = ''
  result.value = ''

  try {
    // 根据是否有问题选择不同的接口
    const endpoint = question.value.trim() 
      ? `${API_BASE_URL}/fetcher/ask`
      : `${API_BASE_URL}/fetcher/summarize`
    
    const requestData = question.value.trim()
      ? { url: url.value, question: question.value }
      : { url: url.value }

    const response = await axios.post(endpoint, requestData)

    if (response.data.code === 200) {
      result.value = response.data.data?.summary || response.data.data?.content || '未获取到内容'
      ElMessage.success('分析完成')
    } else {
      error.value = response.data.message || '抓取失败'
      ElMessage.error(error.value)
    }
  } catch (err: any) {
    console.error('抓取失败:', err)
    error.value = err.response?.data?.message || '网络错误，请稍后重试'
    ElMessage.error(error.value)
  } finally {
    loading.value = false
  }
}

const handleClear = () => {
  url.value = ''
  question.value = ''
  result.value = ''
  error.value = ''
}

const copyResult = async () => {
  if (!result.value) return
  
  try {
    await navigator.clipboard.writeText(result.value)
    ElMessage.success('已复制到剪贴板')
  } catch {
    ElMessage.error('复制失败')
  }
}
</script>

<style scoped lang="scss">
.fetcher-container {
  min-height: 100vh;
  padding: 32px;
  background: linear-gradient(180deg, #f5f7fa 0%, #e8ecf1 100%);
  position: relative;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background:
      radial-gradient(ellipse at 15% 15%, rgba(147, 197, 253, 0.1) 0%, transparent 50%),
      radial-gradient(ellipse at 85% 85%, rgba(196, 181, 253, 0.08) 0%, transparent 50%);
    pointer-events: none;
  }

  h2 {
    margin-bottom: 8px;
    font-size: 32px;
    font-weight: 600;
    color: #1d1d1f;
    letter-spacing: -0.8px;
    position: relative;
    z-index: 1;
  }

  .subtitle {
    color: #86868b;
    font-size: 15px;
    margin-bottom: 32px;
    position: relative;
    z-index: 1;
  }
}

.input-section {
  max-width: 800px;
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: saturate(180%) blur(30px);
  -webkit-backdrop-filter: saturate(180%) blur(30px);
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 20px;
  padding: 28px;
  box-shadow:
    0 4px 20px rgba(0, 0, 0, 0.06),
    0 1px 3px rgba(0, 0, 0, 0.04),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  position: relative;
  z-index: 1;

  .url-input-wrapper {
    margin-bottom: 16px;

    :deep(.el-input) {
      .el-input__wrapper {
        background: rgba(255, 255, 255, 0.9);
        border: 1px solid rgba(0, 0, 0, 0.08);
        border-radius: 12px;
        padding: 4px 12px;
        box-shadow:
          0 2px 8px rgba(0, 0, 0, 0.04),
          inset 0 1px 0 rgba(255, 255, 255, 0.9);
        transition: all 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94);

        &:hover {
          border-color: rgba(0, 0, 0, 0.12);
          background: rgba(255, 255, 255, 1);
        }

        &.is-focus {
          border-color: rgba(0, 122, 255, 0.5);
          background: rgba(255, 255, 255, 1);
          box-shadow:
            0 0 0 4px rgba(0, 122, 255, 0.08),
            0 2px 8px rgba(0, 0, 0, 0.04);
        }
      }

      .el-input__inner {
        font-size: 15px;
        color: #1d1d1f;
      }

      .el-input__prefix {
        color: #86868b;
      }
    }
  }

  .question-input-wrapper {
    margin-bottom: 20px;

    :deep(.el-textarea) {
      .el-textarea__inner {
        background: rgba(255, 255, 255, 0.9);
        border: 1px solid rgba(0, 0, 0, 0.08);
        border-radius: 12px;
        padding: 14px 16px;
        font-size: 15px;
        color: #1d1d1f;
        line-height: 1.6;
        box-shadow:
          0 2px 8px rgba(0, 0, 0, 0.04),
          inset 0 1px 0 rgba(255, 255, 255, 0.9);
        transition: all 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94);
        resize: vertical;

        &::placeholder {
          color: #86868b;
        }

        &:hover {
          border-color: rgba(0, 0, 0, 0.12);
          background: rgba(255, 255, 255, 1);
        }

        &:focus {
          border-color: rgba(0, 122, 255, 0.5);
          background: rgba(255, 255, 255, 1);
          box-shadow:
            0 0 0 4px rgba(0, 122, 255, 0.08),
            0 2px 8px rgba(0, 0, 0, 0.04);
        }
      }
    }
  }

  .action-buttons {
    display: flex;
    gap: 12px;

    :deep(.el-button) {
      height: 46px;
      padding: 0 24px;
      font-size: 15px;
      font-weight: 500;
      border-radius: 12px;
      transition: all 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94);

      .el-icon {
        margin-right: 6px;
      }

      &.el-button--primary {
        background: linear-gradient(135deg, #007aff 0%, #0051d5 100%);
        border: none;
        color: white;
        box-shadow:
          0 4px 16px rgba(0, 122, 255, 0.3),
          0 1px 2px rgba(0, 0, 0, 0.1),
          inset 0 1px 0 rgba(255, 255, 255, 0.2);

        &:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow:
            0 6px 20px rgba(0, 122, 255, 0.35),
            0 2px 4px rgba(0, 0, 0, 0.12);
          background: linear-gradient(135deg, #0077ed 0%, #004ec5 100%);
        }
      }

      &:not(.el-button--primary) {
        background: rgba(255, 255, 255, 0.8);
        border: 1px solid rgba(0, 0, 0, 0.08);
        color: #1d1d1f;

        &:hover:not(:disabled) {
          background: rgba(255, 255, 255, 1);
          border-color: rgba(0, 0, 0, 0.12);
        }
      }
    }
  }
}

.result-section {
  max-width: 800px;
  margin-top: 24px;
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: saturate(180%) blur(30px);
  -webkit-backdrop-filter: saturate(180%) blur(30px);
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 20px;
  padding: 24px;
  box-shadow:
    0 4px 20px rgba(0, 0, 0, 0.06),
    0 1px 3px rgba(0, 0, 0, 0.04),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  position: relative;
  z-index: 1;
  animation: fadeInUp 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);

  .result-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16px;

    h3 {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 18px;
      font-weight: 600;
      color: #1d1d1f;
      margin: 0;

      .el-icon {
        color: #007aff;
      }
    }

    :deep(.el-button) {
      color: #007aff;
      font-size: 14px;

      .el-icon {
        margin-right: 4px;
      }
    }
  }

  .result-content {
    background: rgba(255, 255, 255, 0.6);
    border: 1px solid rgba(0, 0, 0, 0.04);
    border-radius: 14px;
    padding: 20px;

    .result-text {
      color: #1d1d1f;
      font-size: 15px;
      line-height: 1.8;
      white-space: pre-wrap;
      word-break: break-word;
    }
  }
}

.loading-section {
  max-width: 800px;
  margin-top: 24px;
  text-align: center;
  padding: 40px;
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: saturate(180%) blur(30px);
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 20px;
  position: relative;
  z-index: 1;

  .loading-animation {
    display: flex;
    justify-content: center;
    gap: 8px;
    margin-bottom: 16px;

    .dot {
      width: 12px;
      height: 12px;
      background: linear-gradient(135deg, #007aff 0%, #0051d5 100%);
      border-radius: 50%;
      animation: bounce 1.4s ease-in-out infinite;

      &:nth-child(2) {
        animation-delay: 0.2s;
      }

      &:nth-child(3) {
        animation-delay: 0.4s;
      }
    }
  }

  p {
    color: #86868b;
    font-size: 15px;
  }
}

@keyframes bounce {
  0%, 80%, 100% {
    transform: scale(0.6);
    opacity: 0.5;
  }
  40% {
    transform: scale(1);
    opacity: 1;
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.error-section {
  max-width: 800px;
  margin-top: 24px;
  padding: 16px 20px;
  background: rgba(255, 77, 79, 0.1);
  border: 1px solid rgba(255, 77, 79, 0.2);
  border-radius: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
  color: #ff4d4f;
  font-size: 14px;
  position: relative;
  z-index: 1;

  .el-icon {
    font-size: 18px;
  }
}

.tips-section {
  max-width: 800px;
  margin-top: 32px;
  padding: 20px 24px;
  background: rgba(255, 255, 255, 0.5);
  border: 1px solid rgba(0, 0, 0, 0.04);
  border-radius: 16px;
  position: relative;
  z-index: 1;

  h4 {
    font-size: 15px;
    font-weight: 600;
    color: #1d1d1f;
    margin-bottom: 12px;
  }

  ul {
    margin: 0;
    padding-left: 20px;

    li {
      color: #86868b;
      font-size: 14px;
      line-height: 1.8;
    }
  }
}
</style>






