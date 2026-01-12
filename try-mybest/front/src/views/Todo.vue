<template>
  <div class="todo-container">
    <div class="header">
      <div class="header-left">
        <h2>待办事项</h2>
        <div class="stats">
          <span class="pending">{{ pendingCount }} 项待完成</span>
          <span class="completed">{{ completedCount }} 项已完成</span>
        </div>
      </div>
      <el-button type="primary" @click="showCreateDialog = true">
        <el-icon><Plus /></el-icon> 新建待办
      </el-button>
    </div>

    <!-- 筛选器 -->
    <div class="filter-bar">
      <el-radio-group v-model="filter" @change="fetchTodos">
        <el-radio-button label="">全部</el-radio-button>
        <el-radio-button label="PENDING">待完成</el-radio-button>
        <el-radio-button label="COMPLETED">已完成</el-radio-button>
      </el-radio-group>
    </div>

    <!-- 待办列表 -->
    <div class="todo-list" v-loading="loading">
      <TransitionGroup name="list">
        <div
          v-for="todo in todos"
          :key="todo.id"
          :class="['todo-item', { completed: todo.status === 'COMPLETED' }]"
        >
          <div class="todo-check" @click="toggleComplete(todo)">
            <el-icon v-if="todo.status === 'COMPLETED'"><CircleCheckFilled /></el-icon>
            <el-icon v-else><CircleCheck /></el-icon>
          </div>
          
          <div class="todo-content" @click="editTodo(todo)">
            <div class="todo-title">{{ todo.title }}</div>
            <div class="todo-meta">
              <span v-if="todo.dueDate" :class="['due-date', { overdue: isOverdue(todo) }]">
                <el-icon><Calendar /></el-icon>
                {{ formatDate(todo.dueDate) }}
              </span>
              <el-tag :type="getPriorityType(todo.priority)" size="small">
                {{ getPriorityText(todo.priority) }}
              </el-tag>
            </div>
          </div>
          
          <div class="todo-actions">
            <button class="action-btn edit-btn" @click.stop="editTodo(todo)" title="编辑">
              <el-icon><Edit /></el-icon>
            </button>
            <button class="action-btn delete-btn" @click.stop="deleteTodo(todo.id)" title="删除">
              <el-icon><Delete /></el-icon>
            </button>
          </div>
        </div>
      </TransitionGroup>

      <el-empty v-if="todos.length === 0 && !loading" description="暂无待办事项" />
    </div>

    <!-- 创建/编辑对话框 -->
    <el-dialog
      v-model="showCreateDialog"
      :title="editingTodo ? '编辑待办' : '新建待办'"
      width="500px"
      @close="resetForm"
    >
      <el-form :model="form" label-position="top">
        <el-form-item label="标题" required>
          <el-input v-model="form.title" placeholder="请输入待办标题" />
        </el-form-item>
        <el-form-item label="详细内容">
          <el-input v-model="form.content" type="textarea" :rows="3" placeholder="请输入详细内容（可选）" />
        </el-form-item>
        <el-form-item label="优先级">
          <el-radio-group v-model="form.priority">
            <el-radio label="LOW">低</el-radio>
            <el-radio label="MEDIUM">中</el-radio>
            <el-radio label="HIGH">高</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="截止日期">
          <el-date-picker
            v-model="form.dueDate"
            type="datetime"
            placeholder="选择截止日期（可选）"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <button class="dialog-btn cancel-btn" @click="showCreateDialog = false">取消</button>
          <button class="dialog-btn primary-btn" @click="saveTodo" :disabled="saving">
            <span v-if="!saving">{{ editingTodo ? '保存' : '创建' }}</span>
            <span v-else class="loading-spinner">
              <i class="dot"></i><i class="dot"></i><i class="dot"></i>
            </span>
          </button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  Plus, CircleCheckFilled, CircleCheck, Calendar, Edit, Delete
} from '@element-plus/icons-vue'
import request from '@/utils/request'

interface Todo {
  id: number
  title: string
  content: string
  priority: string
  status: string
  dueDate: string | null
  completedAt: string | null
}

const todos = ref<Todo[]>([])
const loading = ref(false)
const saving = ref(false)
const filter = ref('')
const showCreateDialog = ref(false)
const editingTodo = ref<Todo | null>(null)
const form = ref({
  title: '',
  content: '',
  priority: 'MEDIUM',
  dueDate: null as Date | null
})

const pendingCount = computed(() => todos.value.filter(t => t.status === 'PENDING').length)
const completedCount = computed(() => todos.value.filter(t => t.status === 'COMPLETED').length)

const fetchTodos = async () => {
  loading.value = true
  try {
    const params = filter.value ? { status: filter.value } : {}
    const res = await request.get('/todos', { params })
    todos.value = res.data.data || []
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const saveTodo = async () => {
  if (!form.value.title.trim()) {
    ElMessage.warning('请输入待办标题')
    return
  }

  saving.value = true
  try {
    const data = {
      title: form.value.title,
      content: form.value.content,
      priority: form.value.priority,
      dueDate: form.value.dueDate
    }

    if (editingTodo.value) {
      await request.put(`/todos/${editingTodo.value.id}`, data)
      ElMessage.success('更新成功')
    } else {
      await request.post('/todos', data)
      ElMessage.success('创建成功')
    }
    
    showCreateDialog.value = false
    resetForm()
    fetchTodos()
  } catch (error) {
    ElMessage.error('操作失败')
  } finally {
    saving.value = false
  }
}

const editTodo = (todo: Todo) => {
  editingTodo.value = todo
  form.value = {
    title: todo.title,
    content: todo.content || '',
    priority: todo.priority,
    dueDate: todo.dueDate ? new Date(todo.dueDate) : null
  }
  showCreateDialog.value = true
}

const toggleComplete = async (todo: Todo) => {
  try {
    if (todo.status === 'PENDING') {
      await request.put(`/todos/${todo.id}/complete`)
      ElMessage.success('已完成')
    } else {
      await request.put(`/todos/${todo.id}/restore`)
      ElMessage.success('已恢复')
    }
    fetchTodos()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const deleteTodo = async (id: number) => {
  try {
    await ElMessageBox.confirm('确定要删除这个待办吗？', '确认删除', { type: 'warning' })
    await request.delete(`/todos/${id}`)
    ElMessage.success('删除成功')
    fetchTodos()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

const resetForm = () => {
  editingTodo.value = null
  form.value = {
    title: '',
    content: '',
    priority: 'MEDIUM',
    dueDate: null
  }
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = date.getTime() - now.getTime()
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24))
  
  if (days < 0) return '已过期'
  if (days === 0) return '今天'
  if (days === 1) return '明天'
  if (days < 7) return `${days}天后`
  
  return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })
}

const isOverdue = (todo: Todo) => {
  if (!todo.dueDate || todo.status === 'COMPLETED') return false
  return new Date(todo.dueDate) < new Date()
}

const getPriorityType = (priority: string) => {
  const types: Record<string, string> = {
    LOW: 'info',
    MEDIUM: 'warning',
    HIGH: 'danger'
  }
  return types[priority] || 'info'
}

const getPriorityText = (priority: string) => {
  const texts: Record<string, string> = {
    LOW: '低',
    MEDIUM: '中',
    HIGH: '高'
  }
  return texts[priority] || priority
}

onMounted(fetchTodos)
</script>

<style scoped lang="scss">
.todo-container {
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
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 24px;
  position: relative;
  z-index: 1;

  .header-left {
    h2 {
      font-size: 32px;
      font-weight: 600;
      color: #1d1d1f;
      letter-spacing: -0.8px;
      margin-bottom: 8px;
    }

    .stats {
      display: flex;
      gap: 16px;
      font-size: 14px;

      .pending {
        color: #007aff;
      }

      .completed {
        color: #86868b;
      }
    }
  }

  :deep(.el-button--primary) {
    height: 44px;
    padding: 0 24px;
    font-size: 15px;
    font-weight: 500;
    border-radius: 12px;
    background: linear-gradient(135deg, #007aff 0%, #0051d5 100%);
    border: none;
    box-shadow: 0 4px 16px rgba(0, 122, 255, 0.3);

    &:hover {
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(0, 122, 255, 0.35);
    }
  }
}

.filter-bar {
  margin-bottom: 24px;
  position: relative;
  z-index: 1;

  :deep(.el-radio-group) {
    background: rgba(255, 255, 255, 0.7);
    backdrop-filter: blur(20px);
    border-radius: 12px;
    padding: 4px;
    border: 1px solid rgba(0, 0, 0, 0.06);

    .el-radio-button__inner {
      border: none;
      background: transparent;
      color: #86868b;
      font-size: 14px;
      padding: 8px 20px;
      border-radius: 8px;

      &:hover {
        color: #1d1d1f;
      }
    }

    .el-radio-button__original-radio:checked + .el-radio-button__inner {
      background: #007aff;
      color: white;
      box-shadow: 0 2px 8px rgba(0, 122, 255, 0.3);
    }
  }
}

.todo-list {
  max-width: 800px;
  position: relative;
  z-index: 1;
}

.todo-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px 24px;
  background: rgba(255, 255, 255, 0.75);
  backdrop-filter: blur(30px);
  border: 1px solid rgba(0, 0, 0, 0.06);
  border-radius: 16px;
  margin-bottom: 12px;
  transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  }

  &.completed {
    opacity: 0.6;

    .todo-title {
      text-decoration: line-through;
      color: #86868b;
    }
  }

  .todo-check {
    cursor: pointer;
    font-size: 24px;
    color: #86868b;
    transition: all 0.2s;

    &:hover {
      color: #007aff;
      transform: scale(1.1);
    }

    .el-icon {
      &:first-child {
        color: #34c759;
      }
    }
  }

  .todo-content {
    flex: 1;
    cursor: pointer;

    .todo-title {
      font-size: 16px;
      font-weight: 500;
      color: #1d1d1f;
      margin-bottom: 8px;
    }

    .todo-meta {
      display: flex;
      align-items: center;
      gap: 12px;

      .due-date {
        display: flex;
        align-items: center;
        gap: 4px;
        font-size: 13px;
        color: #86868b;

        &.overdue {
          color: #ff3b30;
        }
      }
    }
  }

  .todo-actions {
    display: flex;
    gap: 8px;
    opacity: 0;
    transition: opacity 0.2s;

    .action-btn {
      width: 32px;
      height: 32px;
      border: none;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s;
      font-size: 16px;
      background: transparent;

      &:hover {
        transform: scale(1.1);
      }

      &.edit-btn {
        color: #007aff;
        
        &:hover {
          background: rgba(0, 122, 255, 0.1);
        }
      }

      &.delete-btn {
        color: #ff3b30;
        
        &:hover {
          background: rgba(255, 59, 48, 0.1);
        }
      }
    }
  }

  &:hover .todo-actions {
    opacity: 1;
  }
}

// 列表动画
.list-enter-active,
.list-leave-active {
  transition: all 0.3s ease;
}

.list-enter-from {
  opacity: 0;
  transform: translateX(-30px);
}

.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

// 对话框样式
:deep(.el-dialog) {
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(40px);
  border-radius: 20px;
  border: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.15);

  .el-dialog__header {
    padding: 24px 28px 20px;
    border-bottom: 1px solid rgba(0, 0, 0, 0.06);

    .el-dialog__title {
      font-size: 20px;
      font-weight: 600;
      color: #1d1d1f;
    }
  }

  .el-dialog__body {
    padding: 24px 28px;
  }

  .el-dialog__footer {
    padding: 20px 28px 24px;
    border-top: 1px solid rgba(0, 0, 0, 0.06);
  }

  .dialog-footer {
    display: flex;
    gap: 12px;
    justify-content: flex-end;

    .dialog-btn {
      height: 44px;
      padding: 0 28px;
      border: none;
      border-radius: 12px;
      font-size: 15px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.25s;
      display: flex;
      align-items: center;
      justify-content: center;
      min-width: 100px;

      &.cancel-btn {
        background: rgba(0, 0, 0, 0.04);
        color: #1d1d1f;

        &:hover {
          background: rgba(0, 0, 0, 0.08);
        }

        &:active {
          background: rgba(0, 0, 0, 0.12);
        }
      }

      &.primary-btn {
        background: linear-gradient(135deg, #007aff 0%, #0051d5 100%);
        color: white;
        box-shadow: 0 4px 12px rgba(0, 122, 255, 0.3);

        &:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(0, 122, 255, 0.35);
        }

        &:active:not(:disabled) {
          transform: translateY(0);
        }

        &:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      }

      .loading-spinner {
        display: flex;
        gap: 4px;
        align-items: center;

        .dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: white;
          animation: bounce 1.4s infinite ease-in-out;

          &:nth-child(1) {
            animation-delay: -0.32s;
          }

          &:nth-child(2) {
            animation-delay: -0.16s;
          }
        }
      }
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

  .el-form-item__label {
    font-size: 14px;
    font-weight: 500;
    color: #1d1d1f;
  }

  .el-input__wrapper,
  .el-textarea__inner {
    background: rgba(255, 255, 255, 0.9);
    border: 1px solid rgba(0, 0, 0, 0.08);
    border-radius: 12px;
    transition: all 0.25s;

    &:hover {
      border-color: rgba(0, 0, 0, 0.12);
    }

    &.is-focus,
    &:focus {
      border-color: rgba(0, 122, 255, 0.5);
      box-shadow: 0 0 0 4px rgba(0, 122, 255, 0.08);
    }
  }
}
</style>


