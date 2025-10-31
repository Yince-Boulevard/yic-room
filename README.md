# Yic-Room 聊天应用

一个基于Vue和Rust/Tauri的现代化聊天应用，支持实时消息发送与接收，提供友好的用户界面和流畅的交互体验。

## 技术栈

- **前端框架**: Vue.js
- **构建工具**: Vite
- **桌面应用**: Tauri (Rust)
- **状态管理**: Vuex
- **路由**: Vue Router

## 功能特性

- 实时消息发送与接收
- 聊天记录按日期分组显示
- 用户在线状态显示
- 文件上传功能
- 响应式设计，适配不同屏幕尺寸
- 流畅的消息滚动体验

## 安装与运行

### 前置要求

- Node.js (推荐 v16 或更高版本)
- Rust 和 Cargo (Tauri 依赖)
- Git

### 安装步骤

1. 克隆项目仓库
```bash
git clone https://github.com/yourusername/Yic-Room.git
cd Yic-Room
```

2. 安装依赖
```bash
npm install
```

3. 开发模式运行
```bash
npm run dev
```

4. 构建桌面应用
```bash
npm run tauri build
```

## 项目结构

- `src/`: Vue 前端源代码
- `src-tauri/`: Tauri 桌面应用代码
- `public/`: 静态资源文件
- `project_schedule/`: 项目进度文档

## 贡献指南

欢迎提交 Issues 和 Pull Requests 来改进这个项目！

## 许可证

MIT