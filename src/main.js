import { createApp } from 'vue'
import axios from 'axios'
import App from './App.vue'
import router from './router'
import { API_BASE_URL } from './config/api'
import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap'
import 'bootstrap-icons/font/bootstrap-icons.css'
import '@/assets/style.css'

// All relative /api calls use the deployed backend in production and Vite's
// local proxy during development.
axios.defaults.baseURL = API_BASE_URL

// Mỗi lần khởi chạy server FE mới hoặc mở tab mới: tự xóa phiên đăng nhập cũ nếu không chọn "Ghi nhớ đăng nhập"
const currentBootId = typeof __APP_BOOT_ID__ !== 'undefined' ? __APP_BOOT_ID__ : 'default'
if (sessionStorage.getItem('app_boot_id') !== currentBootId) {
  if (localStorage.getItem('remember_login') !== '1') {
    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_user')
  }
  sessionStorage.setItem('app_boot_id', currentBootId)
}

// Nếu vẫn còn token (do Ghi nhớ đăng nhập), kiểm tra lại với Backend — nếu token hết hạn/DB reset (401) thì tự đăng xuất
const savedToken = localStorage.getItem('auth_token')
if (savedToken && savedToken !== 'undefined' && savedToken !== 'null') {
  axios
    .get('/api/profile', {
      headers: {
        Authorization: `Bearer ${savedToken}`,
        Accept: 'application/json'
      }
    })
    .catch((error) => {
      if (error.response?.status === 401) {
        localStorage.removeItem('auth_token')
        localStorage.removeItem('auth_user')
        localStorage.removeItem('remember_login')
        window.dispatchEvent(new Event('auth:updated'))
      }
    })
}

const app = createApp(App)

app.use(router)
app.mount('#app')
