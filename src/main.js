import { createApp } from "vue";
import App from "./App.vue";
import router from './router';
import store from './store';

// 创建应用实例
const app = createApp(App);

// 使用路由和状态管理
app.use(router);
app.use(store);

// 全局错误处理
app.config.errorHandler = (err, instance, info) => {
  console.error('Vue 全局错误:', err, info);
  store.commit('SET_ERROR', '应用发生错误，请刷新页面重试');
};

// 挂载应用
app.mount("#app");
