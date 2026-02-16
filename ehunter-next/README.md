# eHunter Next - 编译与开发指南

## 环境要求

- Node.js >= 18
- npm >= 9

## 安装依赖

```bash
cd ehunter-next
npm install
```

## 开发模式

实时热更新，修改代码后自动刷新扩展。

```bash
# Firefox 开发模式
npm run dev:firefox

# Chrome 开发模式（默认）
npm run dev
```

启动后会在 `.output/` 目录生成临时扩展文件。

### Firefox 加载临时扩展

1. 打开 Firefox，地址栏输入 `about:debugging#/runtime/this-firefox`
2. 点击「载入临时附加组件」
3. 选择 `.output/firefox-mv2/manifest.json`

### Chrome 加载临时扩展

1. 打开 Chrome，地址栏输入 `chrome://extensions`
2. 右上角开启「开发者模式」
3. 点击「加载已解压的扩展程序」
4. 选择 `.output/chrome-mv3/` 目录

## 生产构建

```bash
# Firefox 构建
npm run build:firefox
# 输出目录: .output/firefox-mv2/

# Chrome MV3 构建
npm run build:chrome
# 输出目录: .output/chrome-mv3/
```

## 打包为 zip

```bash
# Firefox
npm run zip:firefox
# 输出: .output/ehunter-3.0.0-firefox.zip

# Chrome
npm run zip
# 输出: .output/ehunter-3.0.0-chrome.zip
```

## 项目结构

```
ehunter-next/
├── src/
│   ├── entrypoints/          # WXT 入口
│   │   ├── content.ts        # 内容脚本（注入阅读器 UI）
│   │   └── background.ts     # 后台脚本
│   ├── app/
│   │   ├── App.vue           # 根组件
│   │   └── main.ts           # Vue app 工厂函数
│   ├── components/
│   │   ├── ReaderView.vue    # 阅读模式切换
│   │   ├── AlbumScrollView.vue  # 滚动模式
│   │   ├── AlbumBookView.vue    # 翻页模式
│   │   ├── PageView.vue      # 单页图片渲染
│   │   ├── TopBar.vue        # 设置工具栏
│   │   ├── ThumbScrollView.vue  # 缩略图侧栏
│   │   ├── ModalManager.vue  # 弹窗管理
│   │   ├── LoadingView.vue   # 加载状态
│   │   ├── base/             # 基础组件
│   │   └── ui/               # 可复用 UI 组件
│   ├── stores/               # Pinia 状态管理
│   ├── services/             # 业务服务层
│   ├── platform/
│   │   ├── eh/               # e-hentai/exhentai 平台
│   │   └── nh/               # nhentai 平台
│   ├── types/                # TypeScript 类型定义
│   ├── utils/                # 工具函数
│   ├── assets/values/        # i18n 字符串、说明文本
│   └── styles/               # SCSS 样式
├── public/icon/              # 扩展图标
├── wxt.config.ts             # WXT 配置
├── tsconfig.json
└── package.json
```

## 技术栈

| 技术 | 用途 |
|------|------|
| Vue 3 | UI 框架（Composition API + `<script setup>`） |
| WXT | 浏览器扩展构建工具（基于 Vite） |
| Pinia | 状态管理 |
| TypeScript | 全项目类型安全 |
| SCSS Scoped | 组件级样式隔离 |
| Shadow DOM | 与宿主页面样式隔离 |

## 支持的站点

- e-hentai.org
- exhentai.org
- nhentai.net
