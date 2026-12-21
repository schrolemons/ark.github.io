# 验证

- `node --test tests/hash-route.test.mjs`：链接分段、英文空格、中文编码、非法输入、分页与选项往返。需要支持直接运行 TypeScript 的 Node.js（22.18+ 或 24+）。
- `npm run build`：Astro 类型检查与静态构建。
- `node tests/browser-smoke.mjs`：使用 Playwright 和本机 Edge，无头检查人物、翻页、八种粒子、剪贴板、刷新、浏览器后退、画廊键盘与手机截图。先启动 `npm run dev -- --host 127.0.0.1`。

浏览器脚本默认从 `playwright` 包加载；也可把 `PLAYWRIGHT_MODULE` 设置为已有 Playwright `index.mjs` 的 `file:///` URL。`TEST_URL` 可指定测试服务器，默认 `http://127.0.0.1:4321/`。截图输出到忽略提交的 `.screens/`。

- `node tests/mobile-refresh-smoke.mjs`：检查四名角色的立绘与半透明简介同屏、遮罩无侧缝、手机设定详情与首尾切换、触摸滚动边界、About 分类切换条、末页三个链接等高校验及独立页脚停顿，并截图验证 320/390/430/768/844px 布局与减少动态效果偏好。
- `node tests/home-video-smoke.mjs`检查桌面和手机的视频选源、减少动态效果、手动播放、离页暂停、背景音乐键盘操作和滚动提示跳转。
- `node tests/information-smoke.mjs`检查桌面、手机竖屏和横屏的轮播首尾切换、键盘操作、分类链接及图片标题避让。
- `node tests/more-browser-smoke.mjs`检查末页链接、选中状态、页脚展开、Esc收起和手机布局。
- `node tests/world-pointer-smoke.mjs`：真实鼠标移动验证桌面概览和详情粒子排斥、移出复位与离页清理。
- `node tests/operator-motion-smoke.mjs`：验证手机与桌面立绘从右向左进入、旧角色退场时尺寸和纵向位置稳定、返回人物页重播及减少动态效果偏好。
- `node tests/passport-smoke.mjs`检查昵称与通行证布局、键盘关闭、身份切换及播放器挂载与卸载。测试拦截外部播放器请求。
- `node tests/identity-entry-smoke.mjs`：验证输入框内金色提交箭头、空白与中文输入法状态、键盘焦点和提交。
- `node tests/mobile-transition-smoke.mjs`：验证手机整页上下滑动、探索提示、完整轮播图、减少动态效果偏好。

## 链接示例

身份与移动布局检查：`node --test tests/identity.test.mjs` 验证存储解析和特殊值；`node tests/identity-browser-smoke.mjs` 验证首次遮罩、游客/称呼记忆、切换身份、长昵称、画册交互，以及 320/390/768/844px 布局。浏览器脚本使用同一个 `PLAYWRIGHT_MODULE` 和 `TEST_URL` 配置。

特殊称呼在 `src/utils/identity.ts` 的 `SPECIAL_IDENTITIES` 中添加：`aliases` 是匹配值，`name` 与 `english` 是双语展示。仅影响本地显示，不承担账号认证。


- `#operator/lifeng`
- `#world/CIV_DB`
- `#world?page=2`
- `#media/web_modules`
- `#media/visual_archive/Starry_Sky`
- `#information/events?slide=The_Ninth_World`

有英文名称或 ID 时优先使用英文，空格替换为下划线。轮播自动前进使用替换历史记录，避免每次自动切图都增加一条后退记录。

## 媒体资源检查

- 在区分文件名大小写的环境中运行 `node tests/information-smoke.mjs`，检查三张情报轮播图都能解码。
- `node tests/home-video-smoke.mjs` 同时验证 1024px 及以下窗口首次播放选择移动视频、调整窗口时复用视频、移动文件加载失败时回退到桌面 MP4。
- 设计源文件保存在 `design/originals/`，只将网页使用的版本放入 `public/`。更新桌面视频后，可在仓库根目录重新生成移动版。

```sh
ffmpeg -i public/videos/PV04_landscape/hero.mp4 -an \
  -vf "fps=30,scale=1600:-2:flags=lanczos,setsar=1" \
  -c:v libx264 -crf 20 -threads 4 -preset medium -pix_fmt yuv420p -movflags +faststart \
  public/videos/PV04_landscape/hero-mobile.mp4
```
