<template>
  <div class="chat-container">
    <div class="chat-messages" ref="messagesRef">
      <div v-for="(msg, index) in messages" :key="index" :class="['message', msg.role]">
        <div class="avatar">
          <el-icon v-if="msg.role === 'user'"><User /></el-icon>
          <el-icon v-else><ChatDotRound /></el-icon>
        </div>
        <div class="content">{{ msg.content }}</div>
      </div>
      <div v-if="loading" class="message assistant">
        <div class="avatar"><el-icon><ChatDotRound /></el-icon></div>
        <div class="content typing">思考中...</div>
      </div>
    </div>

    <div class="chat-input">
      <el-input
        v-model="input"
        placeholder="输入消息，按 Enter 发送..."
        @keyup.enter="sendMessage"
        :disabled="loading"
      >
        <template #append>
          <el-button @click="sendMessage" :loading="loading">
            <el-icon><Promotion /></el-icon>
          </el-button>
        </template>
      </el-input>
      <el-button class="clear-btn" type="text" @click="clearHistory" :disabled="messages.length === 0">
        清空记录
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, onMounted, watch } from 'vue'
import axios from 'axios'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

const STORAGE_KEY = 'zhibanai_chat_history'

const messages = ref<Message[]>([])
const input = ref('')
const loading = ref(false)
const messagesRef = ref<HTMLElement>()

// 从 localStorage 加载聊天记录
const loadHistory = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      messages.value = JSON.parse(saved)
    }
  } catch (e) {
    console.error('加载聊天记录失败:', e)
  }
}

// 保存聊天记录到 localStorage
const saveHistory = () => {
  try {
    // 只保留最近 100 条消息，避免 localStorage 过大
    const toSave = messages.value.slice(-100)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave))
  } catch (e) {
    console.error('保存聊天记录失败:', e)
  }
}

// 清空聊天记录
const clearHistory = () => {
  messages.value = []
  localStorage.removeItem(STORAGE_KEY)
}

// 监听 messages 变化，自动保存
watch(messages, () => {
  saveHistory()
}, { deep: true })

// 组件挂载时加载历史记录
onMounted(() => {
  loadHistory()
  scrollToBottom()
})

const scrollToBottom = () => {
  nextTick(() => {
    if (messagesRef.value) {
      messagesRef.value.scrollTop = messagesRef.value.scrollHeight
    }
  })
}

const sendMessage = async () => {
  if (!input.value.trim() || loading.value) return

  const userMessage = input.value
  messages.value.push({ role: 'user', content: userMessage })
  input.value = ''
  loading.value = true
  scrollToBottom()

  try {
    const token = localStorage.getItem('token')
    const res = await axios.post(
      'http://localhost:8080/api/chat',
      { message: userMessage },
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      }
    )
    // 后端返回格式: { code: 200, data: { content: "..." } }
    const content = res.data.data?.content || res.data.data || '抱歉，无法获取回复'
    messages.value.push({ role: 'assistant', content })
  } catch (error) {
    messages.value.push({ role: 'assistant', content: '抱歉，发生了错误，请稍后重试。' })
  } finally {
    loading.value = false
    scrollToBottom()
  }
}
</script>

<style scoped lang="scss">
.chat-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, #f5f7fa 0%, #e8ecf1 100%);
  position: relative;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background:
      radial-gradient(ellipse at 20% 20%, rgba(147, 197, 253, 0.08) 0%, transparent 50%),
      radial-gradient(ellipse at 80% 80%, rgba(196, 181, 253, 0.06) 0%, transparent 50%);
    pointer-events: none;
  }
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  position: relative;
  z-index: 1;

  /* 自定义滚动条 - 苹果风格 */
  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.15);
    border-radius: 4px;
    transition: background 0.2s;

    &:hover {
      background: rgba(0, 0, 0, 0.25);
    }
  }

  .message {
    display: flex;
    gap: 12px;
    margin-bottom: 20px;
    animation: messageSlideIn 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);

    .avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      box-shadow:
        0 2px 8px rgba(0, 0, 0, 0.08),
        0 1px 2px rgba(0, 0, 0, 0.04);
      font-size: 18px;
    }

    .content {
      max-width: 70%;
      padding: 14px 18px;
      border-radius: 16px;
      line-height: 1.6;
      font-size: 15px;
      letter-spacing: -0.1px;
      box-shadow:
        0 2px 12px rgba(0, 0, 0, 0.06),
        0 1px 3px rgba(0, 0, 0, 0.04);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      transition: all 0.2s cubic-bezier(0.25, 0.46, 0.45, 0.94);
      white-space: pre-wrap;
      word-break: break-word;

      &:hover {
        transform: translateY(-1px);
        box-shadow:
          0 4px 16px rgba(0, 0, 0, 0.08),
          0 2px 4px rgba(0, 0, 0, 0.06);
      }
    }

    &.user {
      flex-direction: row-reverse;

      .avatar {
        background: linear-gradient(135deg, #007aff 0%, #0051d5 100%);
        color: #fff;
        border: 2px solid rgba(255, 255, 255, 0.3);
      }

      .content {
        background: linear-gradient(135deg, #007aff 0%, #0062ed 100%);
        color: #fff;
        border: 1px solid rgba(255, 255, 255, 0.2);
        box-shadow:
          0 4px 16px rgba(0, 122, 255, 0.25),
          0 2px 4px rgba(0, 0, 0, 0.08),
          inset 0 1px 0 rgba(255, 255, 255, 0.2);
      }
    }

    &.assistant {
      .avatar {
        background: rgba(255, 255, 255, 0.9);
        color: #007aff;
        border: 1px solid rgba(0, 0, 0, 0.06);
      }

      .content {
        background: rgba(255, 255, 255, 0.85);
        color: #1d1d1f;
        border: 1px solid rgba(0, 0, 0, 0.06);
        box-shadow:
          0 2px 12px rgba(0, 0, 0, 0.06),
          0 1px 3px rgba(0, 0, 0, 0.04),
          inset 0 1px 0 rgba(255, 255, 255, 0.8);
      }

      .typing {
        position: relative;
        color: #86868b;
        font-style: italic;

        &::after {
          content: '';
          display: inline-block;
          width: 4px;
          height: 16px;
          background: #86868b;
          margin-left: 4px;
          animation: blink 1s infinite;
        }
      }
    }
  }
}

@keyframes messageSlideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes blink {
  0%, 50% {
    opacity: 1;
  }
  51%, 100% {
    opacity: 0;
  }
}

.chat-input {
  padding: 20px 24px 24px;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: saturate(180%) blur(20px);
  -webkit-backdrop-filter: saturate(180%) blur(20px);
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow:
    0 -2px 12px rgba(0, 0, 0, 0.04),
    inset 0 1px 0 rgba(255, 255, 255, 0.8);
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  gap: 12px;

  :deep(.el-input) {
    flex: 1;
    
    .el-input__wrapper {
      background: rgba(255, 255, 255, 0.9);
      border: 1px solid rgba(0, 0, 0, 0.08);
      border-radius: 12px;
      box-shadow:
        0 2px 8px rgba(0, 0, 0, 0.04),
        inset 0 1px 0 rgba(255, 255, 255, 0.9);
      transition: all 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94);
      padding: 8px 12px;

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

      &::placeholder {
        color: #86868b;
      }
    }
  }

  :deep(.el-input-group__append) {
    background: transparent;
    border: none;
    padding: 0;
    margin-left: 8px;

    .el-button {
      height: 40px;
      width: 40px;
      padding: 0;
      background: linear-gradient(135deg, #007aff 0%, #0051d5 100%);
      border: none;
      border-radius: 10px;
      color: white;
      box-shadow:
        0 4px 12px rgba(0, 122, 255, 0.3),
        0 1px 2px rgba(0, 0, 0, 0.1),
        inset 0 1px 0 rgba(255, 255, 255, 0.2);
      transition: all 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94);

      &:hover {
        transform: translateY(-1px);
        box-shadow:
          0 6px 16px rgba(0, 122, 255, 0.35),
          0 2px 4px rgba(0, 0, 0, 0.12),
          inset 0 1px 0 rgba(255, 255, 255, 0.25);
      }

      &:active {
        transform: translateY(0);
      }

      .el-icon {
        font-size: 18px;
      }
    }
  }

  .clear-btn {
    color: #86868b;
    font-size: 13px;
    padding: 8px 12px;
    
    &:hover {
      color: #ff3b30;
    }
    
    &:disabled {
      color: #c7c7cc;
    }
  }
}
</style>
