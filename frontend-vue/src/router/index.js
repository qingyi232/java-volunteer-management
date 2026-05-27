import Vue from 'vue'
import VueRouter from 'vue-router'

Vue.use(VueRouter)

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue')
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('../views/Register.vue')
  },
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/Home.vue'),
    redirect: '/activity/list',
    children: [
      {
        path: '/activity/list',
        name: 'ActivityList',
        component: () => import('../views/activity/ActivityList.vue')
      },
      {
        path: '/activity/detail/:id',
        name: 'ActivityDetail',
        component: () => import('../views/activity/ActivityDetail.vue')
      },
      {
        path: '/notice/list',
        name: 'NoticeList',
        component: () => import('../views/notice/NoticeList.vue')
      },
      {
        path: '/registration/my',
        name: 'RegistrationMy',
        component: () => import('../views/registration/RegistrationMy.vue'),
        meta: { requireAuth: true }
      },
      {
        path: '/statistics/ranking',
        name: 'StatisticsRanking',
        component: () => import('../views/statistics/StatisticsRanking.vue')
      },
      {
        path: '/certificate/my',
        name: 'CertificateMy',
        component: () => import('../views/certificate/CertificateMy.vue'),
        meta: { requireAuth: true }
      },
      {
        path: '/user/profile',
        name: 'Profile',
        component: () => import('../views/user/Profile.vue'),
        meta: { requireAuth: true }
      },
      {
        path: '/admin/activity',
        name: 'ActivityManage',
        component: () => import('../views/admin/ActivityManage.vue'),
        meta: { requireAuth: true, requireAdmin: true }
      },
      {
        path: '/admin/notice',
        name: 'NoticeManage',
        component: () => import('../views/admin/NoticeManage.vue'),
        meta: { requireAuth: true, requireAdmin: true }
      },
      {
        path: '/admin/users',
        name: 'UserManage',
        component: () => import('../views/admin/UserManage.vue'),
        meta: { requireAuth: true, requireAdmin: true }
      }
    ]
  }
]

const router = new VueRouter({
  mode: 'history',
  base: '/',
  routes
})

router.beforeEach((to, from, next) => {
  if (to.matched.some(record => record.meta.requireAuth)) {
    const token = localStorage.getItem('token')
    if (!token) {
      next({
        path: '/login',
        query: { redirect: to.fullPath }
      })
      return
    }
  }
  next()
})

export default router
