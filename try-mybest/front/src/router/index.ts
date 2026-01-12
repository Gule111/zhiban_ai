import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      redirect: '/login'
    },
    {
      path: '/login',
      name: 'Login',
      component: () => import('@/views/Login.vue')
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('@/views/Register.vue')
    },
    {
      path: '/forgot-password',
      name: 'ForgotPassword',
      component: () => import('@/views/ForgotPassword.vue')
    },
    {
      path: '/home',
      name: 'Home',
      component: () => import('@/views/Home.vue'),
      meta: { requiresAuth: true }
    },
    {
      path: '/main',
      component: () => import('@/layout/MainLayout.vue'),
      redirect: '/main/chat',
      meta: { requiresAuth: true },
      children: [
        {
          path: 'chat',
          name: 'Chat',
          component: () => import('@/views/Chat.vue')
        },
        {
          path: 'knowledge',
          name: 'Knowledge',
          component: () => import('@/views/Knowledge.vue')
        },
        {
          path: 'knowledge/:kbId/chat',
          name: 'KnowledgeChat',
          component: () => import('@/views/KnowledgeChat.vue')
        },
        {
          path: 'assistant',
          name: 'Assistant',
          component: () => import('@/views/Assistant.vue')
        },
        {
          path: 'fetcher',
          name: 'WebFetcher',
          component: () => import('@/views/WebFetcher.vue')
        },
        {
          path: 'todo',
          name: 'Todo',
          component: () => import('@/views/Todo.vue')
        }
      ]
    }
  ]
})

// 路由守卫 - 检查登录状态
router.beforeEach((to, _from, next) => {
  const token = localStorage.getItem('token')
  
  if (to.meta.requiresAuth && !token) {
    // 需要登录但未登录，跳转登录页
    next('/login')
  } else if ((to.path === '/login' || to.path === '/register') && token) {
    // 已登录访问登录/注册页，跳转主页
    next('/home')
  } else {
    next()
  }
})

export default router







