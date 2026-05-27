<template>
  <div class="register-page">
    <div class="register-container">
      <div class="register-left">
        <div class="brand-area">
          <div class="brand-logo">
            <i class="el-icon-s-flag"></i>
          </div>
          <h1 class="brand-name">加入我们</h1>
          <p class="brand-slogan">成为志愿者，让世界更美好</p>
        </div>
      </div>
      
      <div class="register-right">
        <div class="register-box">
          <h2 class="register-heading">创建账户</h2>
          <p class="register-desc">填写信息开始您的志愿服务之旅</p>
          
          <el-form :model="form" :rules="rules" ref="registerForm" label-width="0">
            <el-form-item prop="username">
              <el-input
                v-model="form.username"
                placeholder="用户名"
                prefix-icon="el-icon-user"
              ></el-input>
            </el-form-item>
            
            <el-form-item prop="password">
              <el-input
                v-model="form.password"
                type="password"
                placeholder="密码（至少6位）"
                prefix-icon="el-icon-lock"
              ></el-input>
            </el-form-item>
            
            <el-form-item prop="realName">
              <el-input
                v-model="form.realName"
                placeholder="真实姓名"
                prefix-icon="el-icon-user-solid"
              ></el-input>
            </el-form-item>
            
            <el-form-item prop="phone">
              <el-input
                v-model="form.phone"
                placeholder="手机号"
                prefix-icon="el-icon-phone"
              ></el-input>
            </el-form-item>
            
            <el-form-item prop="email">
              <el-input
                v-model="form.email"
                placeholder="邮箱"
                prefix-icon="el-icon-message"
              ></el-input>
            </el-form-item>

            <el-form-item prop="idCard">
              <el-input
                v-model="form.idCard"
                placeholder="身份证号"
                prefix-icon="el-icon-postcard"
              ></el-input>
            </el-form-item>
            
            <el-form-item>
              <el-button
                type="success"
                class="register-submit"
                :loading="loading"
                @click="handleRegister"
              >
                注册
              </el-button>
            </el-form-item>
          </el-form>
          
          <div class="register-footer">
            <span>已有账号？</span>
            <router-link to="/login" class="login-link">立即登录</router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { register } from '../api/user'

export default {
  name: 'Register',
  data() {
    return {
      form: {
        username: '',
        password: '',
        realName: '',
        phone: '',
        email: '',
        idCard: ''
      },
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          { min: 3, max: 20, message: '用户名长度3-20位', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, message: '密码长度至少6位', trigger: 'blur' }
        ],
        realName: [
          { required: true, message: '请输入真实姓名', trigger: 'blur' }
        ],
        phone: [
          { required: true, message: '请输入手机号', trigger: 'blur' },
          { pattern: /^1[3-9]\d{9}$/, message: '手机号格式不正确', trigger: 'blur' }
        ],
        email: [
          { required: true, message: '请输入邮箱', trigger: 'blur' },
          { type: 'email', message: '邮箱格式不正确', trigger: 'blur' }
        ],
        idCard: [
          { required: true, message: '请输入身份证号', trigger: 'blur' },
          { pattern: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/, message: '身份证号格式不正确', trigger: 'blur' }
        ]
      },
      loading: false
    }
  },
  methods: {
    handleRegister() {
      this.$refs.registerForm.validate(async valid => {
        if (valid) {
          this.loading = true
          try {
            await register(this.form)
            this.$message.success('注册成功，请登录')
            this.$router.push('/login')
          } catch (error) {
            console.error('注册失败:', error)
          } finally {
            this.loading = false
          }
        }
      })
    }
  }
}
</script>

<style scoped>
.register-page {
  width: 100%;
  min-height: 100vh;
  background: linear-gradient(135deg, #E8F5E9 0%, #C8E6C9 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.register-container {
  display: flex;
  max-width: 1000px;
  width: 100%;
  background: #FFFFFF;
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.register-left {
  flex: 1;
  background: linear-gradient(135deg, #00C853 0%, #69F0AE 100%);
  padding: 60px 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.brand-area {
  text-align: center;
  color: #FFFFFF;
}

.brand-logo {
  width: 100px;
  height: 100px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
  font-size: 48px;
}

.brand-name {
  font-size: 32px;
  font-weight: 700;
  margin-bottom: 16px;
}

.brand-slogan {
  font-size: 16px;
  opacity: 0.95;
}

.register-right {
  flex: 1;
  padding: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow-y: auto;
  max-height: 100vh;
}

.register-box {
  width: 100%;
  max-width: 400px;
}

.register-heading {
  font-size: 28px;
  font-weight: 700;
  color: #212121;
  margin-bottom: 8px;
}

.register-desc {
  font-size: 14px;
  color: #757575;
  margin-bottom: 24px;
}

.register-submit {
  width: 100%;
  height: 48px;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
}

.register-footer {
  text-align: center;
  margin-top: 20px;
  font-size: 14px;
  color: #757575;
}

.login-link {
  color: #00C853;
  text-decoration: none;
  font-weight: 600;
  margin-left: 8px;
}

.login-link:hover {
  text-decoration: underline;
}

@media (max-width: 768px) {
  .register-container {
    flex-direction: column;
  }
}
</style>
