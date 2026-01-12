<template>
  <div class="assistant-container">
    <h2>文档助手</h2>

    <el-tabs v-model="activeTab">
      <el-tab-pane label="智能摘要" name="summarize">
        <div class="tool-panel">
          <el-input
            v-model="inputText"
            type="textarea"
            :rows="8"
            placeholder="请输入需要摘要的文本内容..."
          />
          <el-button type="primary" @click="handleSummarize" :loading="loading">
            生成摘要
          </el-button>
        </div>
      </el-tab-pane>

      <el-tab-pane label="重点提取" name="extract">
        <div class="tool-panel">
          <el-input
            v-model="inputText"
            type="textarea"
            :rows="8"
            placeholder="请输入需要提取重点的文本内容..."
          />
          <el-button type="primary" @click="handleExtract" :loading="loading">
            提取重点
          </el-button>
        </div>
      </el-tab-pane>

      <el-tab-pane label="翻译" name="translate">
        <div class="tool-panel">
          <el-input
            v-model="inputText"
            type="textarea"
            :rows="8"
            placeholder="请输入需要翻译的文本内容..."
          />
          <el-select v-model="targetLang" placeholder="目标语言" style="margin: 10px 0;">
            <el-option label="英文" value="英文" />
            <el-option label="中文" value="中文" />
            <el-option label="日文" value="日文" />
          </el-select>
          <el-button type="primary" @click="handleTranslate" :loading="loading">
            翻译
          </el-button>
        </div>
      </el-tab-pane>
    </el-tabs>

    <div v-if="result" class="result-panel">
      <h3>处理结果</h3>
      <div class="result-content">{{ result }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import axios from 'axios'
import { ElMessage } from 'element-plus'

const activeTab = ref('summarize')
const inputText = ref('')
const targetLang = ref('英文')
const result = ref('')
const loading = ref(false)

const handleSummarize = async () => {
  if (!inputText.value.trim()) {
    ElMessage.warning('请输入内容')
    return
  }
  loading.value = true
  try {
    const res = await axios.post('/api/assistant/summarize', { content: inputText.value })
    result.value = res.data.data
  } catch (error) {
    ElMessage.error('处理失败')
  } finally {
    loading.value = false
  }
}

const handleExtract = async () => {
  if (!inputText.value.trim()) {
    ElMessage.warning('请输入内容')
    return
  }
  loading.value = true
  try {
    const res = await axios.post('/api/assistant/extract', { content: inputText.value })
    result.value = res.data.data
  } catch (error) {
    ElMessage.error('处理失败')
  } finally {
    loading.value = false
  }
}

const handleTranslate = async () => {
  if (!inputText.value.trim()) {
    ElMessage.warning('请输入内容')
    return
  }
  loading.value = true
  try {
    const res = await axios.post('/api/assistant/translate', {
      content: inputText.value,
      targetLang: targetLang.value
    })
    result.value = res.data.data
  } catch (error) {
    ElMessage.error('处理失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped lang="scss">
.assistant-container {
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
    margin-bottom: 28px;
    font-size: 32px;
    font-weight: 600;
    color: #1d1d1f;
    letter-spacing: -0.8px;
    position: relative;
    z-index: 1;
  }

  :deep(.el-tabs) {
    position: relative;
    z-index: 1;

    .el-tabs__header {
      background: rgba(255, 255, 255, 0.7);
      backdrop-filter: saturate(180%) blur(20px);
      -webkit-backdrop-filter: saturate(180%) blur(20px);
      border: 1px solid rgba(0, 0, 0, 0.06);
      border-radius: 14px;
      padding: 8px;
      margin-bottom: 24px;
      box-shadow:
        0 2px 12px rgba(0, 0, 0, 0.04),
        inset 0 1px 0 rgba(255, 255, 255, 0.8);
    }

    .el-tabs__nav-wrap::after {
      display: none;
    }

    .el-tabs__item {
      color: #86868b;
      font-size: 15px;
      font-weight: 500;
      letter-spacing: -0.2px;
      padding: 10px 20px;
      border-radius: 10px;
      transition: all 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94);

      &:hover {
        color: #1d1d1f;
        background: rgba(0, 0, 0, 0.03);
      }

      &.is-active {
        color: #007aff;
        background: rgba(0, 122, 255, 0.1);
        font-weight: 600;
      }
    }

    .el-tabs__active-bar {
      display: none;
    }
  }
}

.tool-panel {
  display: flex;
  flex-direction: column;
  gap: 18px;
  max-width: 900px;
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
  animation: panelFadeIn 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);

  :deep(.el-textarea) {
    .el-textarea__inner {
      background: rgba(255, 255, 255, 0.9);
      border: 1px solid rgba(0, 0, 0, 0.08);
      border-radius: 14px;
      padding: 16px;
      font-size: 15px;
      color: #1d1d1f;
      letter-spacing: -0.1px;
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
          0 2px 8px rgba(0, 0, 0, 0.04),
          inset 0 1px 0 rgba(255, 255, 255, 1);
      }
    }
  }

  :deep(.el-select) {
    .el-input__wrapper {
      background: rgba(255, 255, 255, 0.9);
      border: 1px solid rgba(0, 0, 0, 0.08);
      border-radius: 12px;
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
          0 2px 8px rgba(0, 0, 0, 0.04),
          inset 0 1px 0 rgba(255, 255, 255, 1);
      }
    }

    .el-input__inner {
      color: #1d1d1f;
      font-size: 15px;
      letter-spacing: -0.1px;
    }
  }

  :deep(.el-button) {
    align-self: flex-start;
    height: 44px;
    padding: 0 28px;
    font-size: 15px;
    font-weight: 500;
    letter-spacing: -0.2px;
    border-radius: 12px;
    transition: all 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94);

    &.el-button--primary {
      background: linear-gradient(135deg, #007aff 0%, #0051d5 100%);
      border: none;
      color: white;
      box-shadow:
        0 4px 16px rgba(0, 122, 255, 0.3),
        0 1px 2px rgba(0, 0, 0, 0.1),
        inset 0 1px 0 rgba(255, 255, 255, 0.2);

      &:hover {
        transform: translateY(-1px);
        box-shadow:
          0 6px 20px rgba(0, 122, 255, 0.35),
          0 2px 4px rgba(0, 0, 0, 0.12),
          inset 0 1px 0 rgba(255, 255, 255, 0.25);
        background: linear-gradient(135deg, #0077ed 0%, #004ec5 100%);
      }

      &:active {
        transform: translateY(0);
      }

      &.is-loading {
        opacity: 0.7;
      }
    }
  }
}

@keyframes panelFadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.result-panel {
  margin-top: 24px;
  padding: 28px;
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: saturate(180%) blur(30px);
  -webkit-backdrop-filter: saturate(180%) blur(30px);
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 20px;
  max-width: 900px;
  box-shadow:
    0 4px 20px rgba(0, 0, 0, 0.06),
    0 1px 3px rgba(0, 0, 0, 0.04),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  animation: panelFadeIn 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);

  h3 {
    margin-bottom: 16px;
    font-size: 20px;
    font-weight: 600;
    color: #1d1d1f;
    letter-spacing: -0.4px;
  }

  .result-content {
    line-height: 1.8;
    white-space: pre-wrap;
    color: #1d1d1f;
    font-size: 15px;
    letter-spacing: -0.1px;
    padding: 20px;
    background: rgba(255, 255, 255, 0.6);
    border: 1px solid rgba(0, 0, 0, 0.04);
    border-radius: 14px;
    box-shadow:
      0 1px 3px rgba(0, 0, 0, 0.03),
      inset 0 1px 0 rgba(255, 255, 255, 0.8);
  }
}
</style>












