import App from './App'
import uviewPlus from './uni_modules/uview-plus'
import { createSSRApp } from 'vue'
import { createPinia } from 'pinia'

export function createApp() {
  const app = createSSRApp(App)
  app.use(createPinia())
  app.use(uviewPlus)
  return {
    app
  }
}