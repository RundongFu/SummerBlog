# SummerBlog 开发指南

源码位于 `frontend/`。项目使用 Vue 3 浏览器版、原生 CSS 和 Canvas。Vue 运行时随源码提供，开发和构建无需安装 npm 依赖。请使用 Node.js 22 或以上版本。

## 本地启动

```sh
cd frontend
npm run dev
```

打开终端显示的本地地址，默认端口为 5173。保存首页、样式或顶层资源文件后，开发服务器会通知浏览器刷新。

## 构建

```sh
cd frontend
npm run build
```

构建输出为 `frontend/dist/`。部署静态站点时，将该目录作为发布目录。

## 修改入口

- `frontend/index.html` 包含首页和各栏目模板。
- `frontend/style.css` 管理全局样式、日夜配色和界面过渡。
- `frontend/app.js` 管理内容、导航、主题和播放器状态。
- `frontend/assets/weather.js` 管理天气和场景配置。
- `frontend/assets/shore-life.js`、`starry.js` 和 `rhythm.js` 管理海岸动画、星月夜和音乐律动。
- `frontend/assets/drift-bottle.js` 存放漂流瓶里的纸条，可以直接增删。
- `frontend/404.html` 是独立的找不到页面，构建时会一并输出，托管平台在路径不存在时返回它。


