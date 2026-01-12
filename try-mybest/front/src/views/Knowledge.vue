<template>
  <div class="knowledge-container">
    <div class="header">
      <h2>知识库管理</h2>
      <el-button type="primary" @click="showCreateDialog = true">
        <el-icon><Plus /></el-icon> 创建知识库
      </el-button>
    </div>

    <div class="kb-list">
      <el-card v-for="kb in knowledgeBases" :key="kb.id" class="kb-card">
        <template #header>
          <div class="card-header">
            <span>{{ kb.name }}</span>
            <el-dropdown @click.stop>
              <el-icon><MoreFilled /></el-icon>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item @click="openUploadDialog(kb)">
                    <el-icon><Upload /></el-icon> 上传文档
                  </el-dropdown-item>
                  <el-dropdown-item @click="viewKbDetail(kb)">
                    <el-icon><View /></el-icon> 查看文档
                  </el-dropdown-item>
                  <el-dropdown-item divided @click="deleteKb(kb.id)">
                    <el-icon><Delete /></el-icon> 删除知识库
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </template>
        <p class="description">{{ kb.description || '暂无描述' }}</p>
        <div class="card-footer">
          <div class="stats">
            <span><el-icon><Document /></el-icon> {{ kb.documentCount || 0 }} 个文档</span>
          </div>
          <el-button 
            type="primary" 
            size="small" 
            class="chat-btn"
            @click="startChat(kb)"
          >
            <el-icon><ChatDotRound /></el-icon> 开始对话
          </el-button>
        </div>
      </el-card>

      <el-empty v-if="knowledgeBases.length === 0" description="暂无知识库，点击右上角创建" />
    </div>

    <!-- 创建知识库对话框 -->
    <el-dialog v-model="showCreateDialog" title="创建知识库" width="500px">
      <el-form :model="createForm">
        <el-form-item label="名称">
          <el-input v-model="createForm.name" placeholder="请输入知识库名称" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="createForm.description" type="textarea" placeholder="请输入描述" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showCreateDialog = false">取消</el-button>
        <el-button type="primary" @click="createKb">确定</el-button>
      </template>
    </el-dialog>

    <!-- 上传文档对话框 -->
    <el-dialog v-model="showUploadDialog" title="上传文档" width="600px">
      <div class="upload-info" v-if="currentKb">
        <p>上传到知识库：<strong>{{ currentKb.name }}</strong></p>
        <p class="tip">支持 PDF、Word、TXT、Markdown 格式，单个文件最大 50MB</p>
      </div>
      <el-upload
        ref="uploadRef"
        class="upload-area"
        drag
        :action="`${API_BASE_URL}/knowledge-base/${currentKb?.id}/documents`"
        :headers="uploadHeaders"
        :on-success="handleUploadSuccess"
        :on-error="handleUploadError"
        :before-upload="beforeUpload"
        accept=".pdf,.doc,.docx,.txt,.md"
        multiple
      >
        <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
        <div class="el-upload__text">
          拖拽文件到此处，或 <em>点击上传</em>
        </div>
      </el-upload>
      <template #footer>
        <el-button @click="showUploadDialog = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 知识库详情对话框 -->
    <el-dialog v-model="showDetailDialog" :title="currentKb?.name + ' - 文档列表'" width="800px">
      <div class="doc-list">
        <el-table :data="documents" v-loading="loadingDocs" empty-text="暂无文档">
          <el-table-column prop="name" label="文件名" min-width="200" />
          <el-table-column prop="fileType" label="类型" width="80">
            <template #default="{ row }">
              <el-tag size="small">{{ row.fileType?.toUpperCase() }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="fileSize" label="大小" width="100">
            <template #default="{ row }">
              {{ formatFileSize(row.fileSize) }}
            </template>
          </el-table-column>
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="getStatusType(row.status)" size="small">
                {{ getStatusText(row.status) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="140">
            <template #default="{ row }">
              <el-button type="primary" text size="small" @click="viewDocument(row)">
                查看
              </el-button>
              <el-button type="danger" text size="small" @click="deleteDoc(row.id)">
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <el-button @click="openUploadDialog(currentKb!)">上传文档</el-button>
        <el-button type="primary" @click="showDetailDialog = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import axios from 'axios'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, MoreFilled, Document, Upload, View, Delete, UploadFilled, ChatDotRound } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const API_BASE_URL = 'http://localhost:8080/api'
const router = useRouter()

interface KnowledgeBase {
  id: number
  name: string
  description: string
  documentCount: number
}

interface DocumentItem {
  id: number
  name: string
  fileType: string
  fileSize: number
  fileUrl: string
  status: string
}

const knowledgeBases = ref<KnowledgeBase[]>([])
const documents = ref<DocumentItem[]>([])
const showCreateDialog = ref(false)
const showUploadDialog = ref(false)
const showDetailDialog = ref(false)
const loadingDocs = ref(false)
const createForm = ref({ name: '', description: '' })
const currentKb = ref<KnowledgeBase | null>(null)
const uploadRef = ref()

// 上传请求头（带 Token）
const uploadHeaders = computed(() => ({
  Authorization: `Bearer ${localStorage.getItem('token') || ''}`
}))

const fetchKnowledgeBases = async () => {
  try {
    const token = localStorage.getItem('token')
    const res = await axios.get(`${API_BASE_URL}/knowledge-base`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })
    // 处理分页数据或直接数组
    const data = res.data.data?.records || res.data.data || []
    // 确保 documentCount 有值
    knowledgeBases.value = data.map((kb: any) => ({
      ...kb,
      documentCount: kb.documentCount ?? 0
    }))
    console.log('知识库列表:', knowledgeBases.value)
  } catch (error) {
    console.error('获取知识库列表失败:', error)
  }
}

const createKb = async () => {
  if (!createForm.value.name.trim()) {
    ElMessage.warning('请输入知识库名称')
    return
  }
  try {
    await axios.post(`${API_BASE_URL}/knowledge-base`, createForm.value)
    ElMessage.success('创建成功')
    showCreateDialog.value = false
    createForm.value = { name: '', description: '' }
    fetchKnowledgeBases()
  } catch (error) {
    ElMessage.error('创建失败')
  }
}

const deleteKb = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这个知识库吗？所有文档也会被删除。', '确认删除', {
      type: 'warning'
    })
    await axios.delete(`${API_BASE_URL}/knowledge-base/${id}`)
    ElMessage.success('删除成功')
    fetchKnowledgeBases()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const openUploadDialog = (kb: KnowledgeBase) => {
  currentKb.value = kb
  showUploadDialog.value = true
}

// 开始对话 - 跳转到知识库对话页面
const startChat = (kb: KnowledgeBase) => {
  router.push(`/main/knowledge/${kb.id}/chat`)
}

const viewKbDetail = async (kb: KnowledgeBase) => {
  currentKb.value = kb
  showDetailDialog.value = true
  loadingDocs.value = true
  try {
    const token = localStorage.getItem('token')
    const res = await axios.get(`${API_BASE_URL}/knowledge-base/${kb.id}/documents`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {}
    })
    documents.value = res.data.data || []
    // 同时更新当前知识库的文档数量
    kb.documentCount = documents.value.length
  } catch (error) {
    console.error(error)
    documents.value = []
  } finally {
    loadingDocs.value = false
  }
}

// 查看/下载文档
const viewDocument = (doc: DocumentItem) => {
  if (doc.fileUrl) {
    window.open(doc.fileUrl, '_blank')
  } else {
    ElMessage.warning('文档链接不可用')
  }
}

const deleteDoc = async (docId: number) => {
  if (!currentKb.value) return
  try {
    await ElMessageBox.confirm('确定要删除这个文档吗？', '确认删除', { type: 'warning' })
    await axios.delete(`${API_BASE_URL}/knowledge-base/${currentKb.value.id}/documents/${docId}`)
    ElMessage.success('删除成功')
    viewKbDetail(currentKb.value)
    fetchKnowledgeBases()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const beforeUpload = (file: File) => {
  const maxSize = 50 * 1024 * 1024 // 50MB
  if (file.size > maxSize) {
    ElMessage.error('文件大小不能超过 50MB')
    return false
  }
  return true
}

const handleUploadSuccess = () => {
  ElMessage.success('上传成功，正在处理中...')
  fetchKnowledgeBases()
  if (currentKb.value) {
    viewKbDetail(currentKb.value)
  }
}

const handleUploadError = () => {
  ElMessage.error('上传失败')
}

const formatFileSize = (bytes: number) => {
  if (!bytes) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    PENDING: 'info',
    PROCESSING: 'warning',
    COMPLETED: 'success',
    FAILED: 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    PENDING: '待处理',
    PROCESSING: '处理中',
    COMPLETED: '已完成',
    FAILED: '失败'
  }
  return texts[status] || status
}

onMounted(fetchKnowledgeBases)
</script>

<style scoped lang="scss">
.knowledge-container {
  min-height: 100vh;
  padding: 32px;
  background: linear-gradient(180deg, #f5f7fa 0%, #e8ecf1 100%);
  position: relative;

  &::before {
    content: '';
    position: absolute;
    inset: 0;
    background:
      radial-gradient(ellipse at 10% 10%, rgba(147, 197, 253, 0.1) 0%, transparent 50%),
      radial-gradient(ellipse at 90% 90%, rgba(196, 181, 253, 0.08) 0%, transparent 50%);
    pointer-events: none;
  }
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
  position: relative;
  z-index: 1;

  h2 {
    font-size: 32px;
    font-weight: 600;
    color: #1d1d1f;
    letter-spacing: -0.8px;
  }

  :deep(.el-button) {
    height: 44px;
    padding: 0 24px;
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

      .el-icon {
        margin-right: 6px;
      }
    }
  }
}

.kb-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 24px;
  position: relative;
  z-index: 1;
}

.kb-card {
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: saturate(180%) blur(30px);
  -webkit-backdrop-filter: saturate(180%) blur(30px);
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 20px;
  box-shadow:
    0 4px 20px rgba(0, 0, 0, 0.06),
    0 1px 3px rgba(0, 0, 0, 0.04),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  animation: cardFadeIn 0.4s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  overflow: hidden;

  &:hover {
    transform: translateY(-4px);
    box-shadow:
      0 8px 32px rgba(0, 0, 0, 0.1),
      0 2px 8px rgba(0, 0, 0, 0.06),
      inset 0 1px 0 rgba(255, 255, 255, 1);
  }

  :deep(.el-card__header) {
    background: transparent;
    border-bottom: 1px solid rgba(0, 0, 0, 0.04);
    padding: 20px 24px;
  }

  :deep(.el-card__body) {
    padding: 20px 24px;
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;

    span {
      font-size: 18px;
      font-weight: 600;
      color: #1d1d1f;
      letter-spacing: -0.3px;
    }

    :deep(.el-dropdown) {
      .el-icon {
        font-size: 20px;
        color: #86868b;
        cursor: pointer;
        transition: all 0.2s;
        padding: 4px;
        border-radius: 6px;

        &:hover {
          color: #1d1d1f;
          background: rgba(0, 0, 0, 0.05);
        }
      }
    }
  }

  .description {
    color: #86868b;
    margin-bottom: 16px;
    font-size: 14px;
    line-height: 1.6;
    letter-spacing: -0.1px;
  }

  .card-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .stats {
    color: #1d1d1f;
    font-size: 14px;
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 10px 14px;
    background: rgba(0, 122, 255, 0.08);
    border-radius: 10px;

    .el-icon {
      color: #007aff;
      font-size: 16px;
    }
  }

  .chat-btn {
    background: linear-gradient(135deg, #34c759 0%, #28a745 100%);
    border: none;
    border-radius: 10px;
    padding: 10px 16px;
    font-size: 14px;
    font-weight: 500;
    box-shadow: 0 4px 12px rgba(52, 199, 89, 0.3);
    transition: all 0.25s;

    &:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 6px 16px rgba(52, 199, 89, 0.35);
    }

    &:disabled {
      background: #c7c7cc;
      box-shadow: none;
      cursor: not-allowed;
    }

    .el-icon {
      margin-right: 4px;
    }
  }
}

@keyframes cardFadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

:deep(.el-empty) {
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: saturate(180%) blur(30px);
  -webkit-backdrop-filter: saturate(180%) blur(30px);
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 20px;
  padding: 60px 40px;
  box-shadow:
    0 4px 20px rgba(0, 0, 0, 0.06),
    0 1px 3px rgba(0, 0, 0, 0.04),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);

  .el-empty__description {
    color: #86868b;
    font-size: 15px;
    letter-spacing: -0.1px;
  }
}

.upload-info {
  margin-bottom: 20px;
  
  p {
    color: #1d1d1f;
    font-size: 15px;
    margin-bottom: 8px;
    
    strong {
      color: #007aff;
    }
  }
  
  .tip {
    color: #86868b;
    font-size: 13px;
  }
}

.upload-area {
  :deep(.el-upload-dragger) {
    background: rgba(255, 255, 255, 0.8);
    border: 2px dashed rgba(0, 122, 255, 0.3);
    border-radius: 16px;
    padding: 40px;
    transition: all 0.25s;
    
    &:hover {
      border-color: rgba(0, 122, 255, 0.5);
      background: rgba(0, 122, 255, 0.05);
    }
    
    .el-icon--upload {
      font-size: 48px;
      color: #007aff;
      margin-bottom: 16px;
    }
    
    .el-upload__text {
      color: #86868b;
      font-size: 15px;
      
      em {
        color: #007aff;
        font-style: normal;
      }
    }
  }
}

.doc-list {
  :deep(.el-table) {
    background: transparent;
    
    th.el-table__cell {
      background: rgba(0, 0, 0, 0.02);
    }
    
    td.el-table__cell {
      background: transparent;
    }
  }
}

:deep(.el-dialog) {
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: saturate(180%) blur(40px);
  -webkit-backdrop-filter: saturate(180%) blur(40px);
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 20px;
  box-shadow:
    0 20px 60px rgba(0, 0, 0, 0.15),
    0 4px 12px rgba(0, 0, 0, 0.08),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);

  .el-dialog__header {
    padding: 24px 28px 20px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.06);

    .el-dialog__title {
      font-size: 20px;
      font-weight: 600;
      color: #1d1d1f;
      letter-spacing: -0.4px;
    }
  }

  .el-dialog__body {
    padding: 24px 28px;
  }

  .el-dialog__footer {
    padding: 20px 28px 24px;
    border-top: 1px solid rgba(0, 0, 0, 0.06);
  }

  .el-form-item__label {
    color: #1d1d1f;
    font-size: 14px;
    font-weight: 500;
    letter-spacing: -0.1px;
  }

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

  .el-input__inner,
  .el-textarea__inner {
    color: #1d1d1f;
    font-size: 15px;
    letter-spacing: -0.1px;

    &::placeholder {
      color: #86868b;
    }
  }

  .el-textarea__inner {
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(0, 0, 0, 0.08);
    border-radius: 12px;
    padding: 12px 16px;
    box-shadow:
      0 2px 8px rgba(0, 0, 0, 0.04),
      inset 0 1px 0 rgba(255, 255, 255, 0.9);
    transition: all 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94);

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

  .el-button {
    height: 40px;
    padding: 0 24px;
    font-size: 15px;
    font-weight: 500;
    letter-spacing: -0.2px;
    border-radius: 10px;
    transition: all 0.25s cubic-bezier(0.25, 0.46, 0.45, 0.94);

    &.el-button--default {
      background: rgba(0, 0, 0, 0.04);
      border: 1px solid rgba(0, 0, 0, 0.08);
      color: #1d1d1f;

      &:hover {
        background: rgba(0, 0, 0, 0.08);
        border-color: rgba(0, 0, 0, 0.12);
      }
    }

    &.el-button--primary {
      background: linear-gradient(135deg, #007aff 0%, #0051d5 100%);
      border: none;
      color: white;
      box-shadow:
        0 4px 12px rgba(0, 122, 255, 0.3),
        0 1px 2px rgba(0, 0, 0, 0.1),
        inset 0 1px 0 rgba(255, 255, 255, 0.2);

      &:hover {
        transform: translateY(-1px);
        box-shadow:
          0 6px 16px rgba(0, 122, 255, 0.35),
          0 2px 4px rgba(0, 0, 0, 0.12),
          inset 0 1px 0 rgba(255, 255, 255, 0.25);
        background: linear-gradient(135deg, #0077ed 0%, #004ec5 100%);
      }

      &:active {
        transform: translateY(0);
      }
    }
  }
}
</style>







