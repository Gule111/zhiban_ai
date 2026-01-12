<template>
  <div class="kb-chat-container">
    <!-- 头部信息 -->
    <div class="chat-header">
      <div class="kb-info">
        <el-button text @click="goBack" class="back-btn">
          <el-icon><ArrowLeft /></el-icon>
        </el-button>
        <div class="kb-title">
          <h3>{{ knowledgeBase?.name || '知识库对话' }}</h3>
          <span class="doc-count">{{ knowledgeBase?.documentCount || 0 }} 个文档</span>
        </div>
      </div>
      <el-button type="text" @click="clearHistory">清空记录</el-button>
    </div>

    <!-- 聊天消息区域 -->
    <div class="chat-messages" ref="messagesRef">
      <div class="welcome-message" v-if="messages.length === 0">
        <el-icon class="welcome-icon"><ChatDotRound /></el-icon>
        <h3>基于知识库的智能问答</h3>
        <p>我会根据「{{ knowledgeBase?.name }}」中的文档内容来回答你的问题</p>
      </div>
      
      <div v-for="(msg, index) in messages" :key="index" :class="['message', msg.role]">
        <div class="avatar">
          <el-icon v-if="msg.role === 'user'"><User /></el-icon>
          <el-icon v-else><ChatDotRound /></el-icon>
        </div>
        <div class="content">{{ msg.content }}</div>
      </div>
      
      <div v-if="loading" class="message assistant">
        <div class="avatar"><el-icon><ChatDotRound /></el-icon></div>
        <div class="content typing">正在检索知识库并生成回答...</div>
      </div>
    </div>

    <!-- 输入区域 -->
    <div class="chat-input">
      <el-input
        v-model="input"
        placeholder="输入问题，AI 会基于知识库内容回答..."
        @keyup.enter="sendMessage"
        :disabled="loading"
      >
        <template #append>
          <el-button @click="sendMessage" :loading="loading">
            <el-icon><Promotion /></el-icon>
          </el-button>
        </template>
      </el-input>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import axios from 'axios'
import { ElMessage } from 'element-plus'
import { ArrowLeft, User, ChatDotRound, Promotion } from '@element-plus/icons-vue'

interface Message {
  role: 'user' | 'assistant'
  content: string
}

interface KnowledgeBase {
  id: number
  name: string
  description: string
  documentCount: number
}

const route = useRoute()
const router = useRouter()
const kbId = ref<number>(Number(route.params.kbId))

const knowledgeBase = ref<KnowledgeBase | null>(null)
const messages = ref<Message[]>([])
const input = ref('')
const loading = ref(false)
const messagesRef = ref<HTMLElement>()

// localStorage key
const getStorageKey = () => `zhibanai_kb_chat_${kbId.value}`

// 加载知识库信息
const loadKnowledgeBase = async () => {
  try {
    const token = localStorage.getItem('token')
    const res = await axios.get(`http://localhost:8080/api/knowledge-base/${kbId.value}`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })
    knowledgeBase.value = res.data.data
  } catch (error) {
    console.error('加载知识库信息失败:', error)
    ElMessage.error('加载知识库信息失败')
  }
}

// 加载聊天历史
const loadHistory = () => {
  try {
    const saved = localStorage.getItem(getStorageKey())
    if (saved) {
      messages.value = JSON.parse(saved)
    }
  } catch (e) {
    console.error('加载聊天记录失败:', e)
  }
}

// 保存聊天历史
const saveHistory = () => {
  try {
    const toSave = messages.value.slice(-50) // 每个知识库保留 50 条
    localStorage.setItem(getStorageKey(), JSON.stringify(toSave))
  } catch (e) {
    console.error('保存聊天记录失败:', e)
  }
}

// 清空聊天记录
const clearHistory = () => {
  messages.value = []
  localStorage.removeItem(getStorageKey())
}

// 监听消息变化，自动保存
watch(messages, () => {
  saveHistory()
}, { deep: true })

// 滚动到底部
const scrollToBottom = () => {
  nextTick(() => {
    if (messagesRef.value) {
      messagesRef.value.scrollTop = messagesRef.value.scrollHeight
    }
  })
}

// 返回知识库列表
const goBack = () => {
  router.push('/knowledge')
}

// 发送消息（调用 RAG 接口）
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
      'http://localhost:8080/api/chat/rag',
      { 
        message: userMessage,
        kbId: kbId.value
      },
      {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      }
    )
    const content = res.data.data?.content || res.data.data || '抱歉，无法获取回复'
    messages.value.push({ role: 'assistant', content })
  } catch (error) {
    console.error('RAG 对话失败:', error)
    messages.value.push({ role: 'assistant', content: '抱歉，发生了错误，请稍后重试。' })
  } finally {
    loading.value = false
    scrollToBottom()
  }
}

onMounted(() => {
  loadKnowledgeBase()
  loadHistory()
  scrollToBottom()
})
</script>

<style scoped lang="scss">
.kb-chat-container {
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
      radial-gradient(ellipse at 20% 20%, rgba(52, 199, 89, 0.08) 0%, transparent 50%),
      radial-gradient(ellipse at 80% 80%, rgba(147, 197, 253, 0.06) 0%, transparent 50%);
    pointer-events: none;
  }
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(20px);
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  position: relative;
  z-index: 2;

  .kb-info {
    display: flex;
    align-items: center;
    gap: 12px;

    .back-btn {
      font-size: 20px;
      color: #007aff;
      padding: 8px;
      
      &:hover {
        background: rgba(0, 122, 255, 0.1);
        border-radius: 8px;
      }
    }

    .kb-title {
      h3 {
        font-size: 18px;
        font-weight: 600;
        color: #1d1d1f;
        margin: 0;
      }

      .doc-count {
        font-size: 13px;
        color: #34c759;
      }
    }
  }
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  position: relative;
  z-index: 1;

  &::-webkit-scrollbar {
    width: 8px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(0, 0, 0, 0.15);
    border-radius: 4px;
  }

  .welcome-message {
    text-align: center;
    padding: 60px 20px;
    color: #86868b;

    .welcome-icon {
      font-size: 64px;
      color: #34c759;
      margin-bottom: 20px;
    }

    h3 {
      font-size: 24px;
      font-weight: 600;
      color: #1d1d1f;
      margin-bottom: 12px;
    }

    p {
      font-size: 15px;
      max-width: 400px;
      margin: 0 auto;
      line-height: 1.6;
    }
  }

  .message {
    display: flex;
    gap: 12px;
    margin-bottom: 20px;
    animation: messageSlideIn 0.3s ease;

    .avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      font-size: 18px;
    }

    .content {
      max-width: 70%;
      padding: 14px 18px;
      border-radius: 16px;
      line-height: 1.6;
      font-size: 15px;
      white-space: pre-wrap;
      word-break: break-word;
    }

    &.user {
      flex-direction: row-reverse;

      .avatar {
        background: linear-gradient(135deg, #34c759 0%, #28a745 100%);
        color: #fff;
      }

      .content {
        background: linear-gradient(135deg, #34c759 0%, #28a745 100%);
        color: #fff;
        box-shadow: 0 4px 16px rgba(52, 199, 89, 0.25);
      }
    }

    &.assistant {
      .avatar {
        background: rgba(255, 255, 255, 0.9);
        color: #34c759;
        border: 1px solid rgba(0, 0, 0, 0.06);
      }

      .content {
        background: rgba(255, 255, 255, 0.85);
        color: #1d1d1f;
        border: 1px solid rgba(0, 0, 0, 0.06);
      }

      .typing {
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
  0%, 50% { opacity: 1; }
  51%, 100% { opacity: 0; }
}

.chat-input {
  padding: 20px 24px 24px;
  background: rgba(255, 255, 255, 0.7);
  backdrop-filter: blur(20px);
  border-top: 1px solid rgba(0, 0, 0, 0.06);
  position: relative;
  z-index: 2;

  :deep(.el-input) {
    .el-input__wrapper {
      background: rgba(255, 255, 255, 0.9);
      border: 1px solid rgba(0, 0, 0, 0.08);
      border-radius: 12px;
      padding: 8px 12px;

      &.is-focus {
        border-color: rgba(52, 199, 89, 0.5);
        box-shadow: 0 0 0 4px rgba(52, 199, 89, 0.08);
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
      background: linear-gradient(135deg, #34c759 0%, #28a745 100%);
      border: none;
      border-radius: 10px;
      color: white;
      box-shadow: 0 4px 12px rgba(52, 199, 89, 0.3);

      &:hover {
        transform: translateY(-1px);
        box-shadow: 0 6px 16px rgba(52, 199, 89, 0.35);
      }
    }
  }
}
</style>




