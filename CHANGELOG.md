# 发布记录

## GitHub Pages v2.6.2 · 2026-12-01

- 修复订单面板底边裁掉 Query 菜单第二项的问题。仅有一笔订单、或滚动到列表末尾时，Sale Query 和 Refund Query 均可完整显示并点击。菜单随订单按钮定位，屏幕下方空间不足时向上展开。
- Chrome 和 WebKit 已使用合成订单验证鼠标、键盘、小屏、横屏和长列表滚动。处理中的退款通过 Refund Query 向原订单站点发送 `/v4/refund/query`，并根据拦截的验签响应更新状态。真实订单与手机实机待验。
- 网页及静态资源缓存版本 v2.6.2，通过 main 根目录发布到 GitHub Pages。[在线工作台](https://mylys.github.io/checkout-offline-demo/) · [部署记录](https://github.com/mylys/checkout-offline-demo/deployments/github-pages)

## GitHub Pages v2.6.1 · 2026-12-01

- 支付工作台右上角可选择生产站点，默认 SG，也可切换 FRA、US。当前标签页刷新会恢复选择。三个生产站点均使用 `/v4/payment/prePay`，SDK 会话和脚本跟随站点；沙箱统一使用 `https://sandbox-acquirer-payment.pingpongx.com/v4/payment/prePay`。[官方端点表](https://acquirer-api-docs-v4-en.pingpongx.com/notes/zh/onlinePayment/developer/endpoint/)
- 交易确认框和订单历史显示站点。查单、退款、退款查询和关单使用原订单站点，旧版生产订单沿用 FRA。切换生产站点后，须重新发起该站的 SDK 会话。
- Chrome 和 WebKit 使用合成商户拦截请求，分别验证三个生产站点和沙箱的跳转、内嵌、OnePage 和 Elements，及切站后订单操作、旧记录和刷新。四个预下单地址均响应了来自 GitHub Pages 的跨域预检。真实付款、商户异步通知及手机实机待验。
- 网页与静态资源缓存版本 v2.6.1，发布渠道为 GitHub Pages 的 main 根目录。[在线工作台](https://mylys.github.io/checkout-offline-demo/) · [部署记录](https://github.com/mylys/checkout-offline-demo/deployments/github-pages)

## GitHub Pages v2.6.0 · 2026-12-01 · 本地预览，未发布

- 预览版新增了生产站点选择控件，并在 Chrome 和 WebKit 验证小屏、横屏、刷新与环境切换。支付路由于 v2.6.1 接入。

## GitHub Pages v2.5.0 · 2026-11-30

- 网页版「商家配置」新增「记住本机商户」，默认关闭。导入前或导入后均可开启。下次在同一浏览器通过网站密码验证后，会载入生产与沙箱的商户、各环境的选中项和上次使用的环境。
- 此选项将商户配置用 AES-GCM 加密，密文及不可导出的浏览器密钥保存在本机 IndexedDB。后续导入、替换和选择会同步保存。取消勾选会删除本机副本，本页仍可继续操作。「清空商户」同时清除本页和已启用的缓存。清除站点数据、更换设备或浏览器后，需要重新导入。
- Chrome 与 WebKit 使用独立浏览器资料验证了关闭进程再启动、跨日解锁、127 个生产与 2 个沙箱合成商户的选择恢复、更新密钥后的请求签名、缓存损坏与清除、拒绝旧标签页覆写。Chrome 回归了未开启缓存时的四种收银台与订单操作，并验证浏览器禁用站点数据库时仍可手工导入。网关响应由测试拦截，真实资金交易和手机实机待验。
- 网页和静态资源缓存版本 v2.5.0，桌面安装包 v2.0.0。发布目标为 main 根目录的 GitHub Pages，部署状态见在线记录。[工作台](https://mylys.github.io/checkout-offline-demo/) · [部署记录](https://github.com/mylys/checkout-offline-demo/deployments/github-pages)

## GitHub Pages v2.4.0 · 2026-11-30

- 首页、桌面版入口和支付回跳页新增访问密码。验证通过后才请求工作台页面内容、业务脚本和商户组件。原查询参数和订单定位链接继续生效。
- 浏览器按北京时间的八位年月日计算 `MD5(输入密码 + YYYYMMDD)`。本地保存日期、32 位小写十六进制摘要及其签名。同一浏览器当天可刷新或新开标签页，北京时间跨日后重新验证。无法使用本地存储时，当次输入正确仍可进入。
- 密码配置位于 `access-password.json`，包含公钥和受密码保护的签名密钥。在仓库目录运行 `node scripts/set-access-password.mjs`，从标准输入提供新密码即可重新生成配置，再发布后生效。商户凭据继续使用原有的内存机制。静态站点的密码控制页面入口，公开仓库及静态文件仍可访问。
- Chrome 和 WebKit 已验证密码错误时不加载业务资源、正确密码与独立 MD5 计算一致、跨日重新验证、拒绝篡改凭证，以及小屏、横屏、深浅色和放大文字。Chrome 使用合成商户与拦截响应回归四种收银台和订单操作。真实资金交易与手机实机待验。
- 网页版本及缓存标识 v2.4.0，桌面安装包 v2.0.0。本版通过 GitHub Pages 的 main 根目录发布。[工作台](https://mylys.github.io/checkout-offline-demo/) · [GitHub Pages 部署状态](https://github.com/mylys/checkout-offline-demo/deployments/github-pages)

## GitHub Pages v2.3.0 · 2026-11-27

- 生产工作台首次打开时选中首个可用国家，内置配置为马来西亚。10 个国家／地区按当前选择填入币种、语言、商品、示例买家、配送和账单地址。成功与取消回跳使用 HTTPS。只需手工导入商户 Excel，已导入的适用生产资料和匹配规则优先，也可直接编辑表单。
- 默认跳转模式在用户确认时新开收银台页面，原工作台保留商户选择和订单列表。网关返回的支付地址通过验签和域名检查后才打开。浏览器拦截新窗口时，可点击订单结果里的链接继续使用同一笔订单。
- 当前标签页刷新或同页返回时，恢复已保存的资料、支付配置、订单表单、收银台模式及手工改动。商户密钥仅存于内存。浏览器可在短时导航时通过 Service Worker 的内存交接商户，交接窗口最长 30 秒。内存已释放时只需重新导入商户表，原商户在文件中时自动选回。新开工作台的两套环境均从零个商户开始。
- macOS Chrome 以合成商户验证了 127 个商户的导入与选择、10 国默认资料、Excel 订单与自定义资料覆盖、连续三次刷新、同页回跳与后退、新页面隔离、弹窗拦截和验签失败。四种收银台、查询、退款和关单通过拦截响应回归。macOS WebKit 同样通过了新页打开、连续刷新及同页返回。另验证了禁用 Service Worker 时的草稿保留与商户重导。实际资金交易、商户异步通知和移动设备实机待验。
- 网页和静态资源缓存版本 v2.3.0，桌面安装包 v2.0.0。本版从公开仓库的 main 根目录发布，实际部署状态见 GitHub Pages 记录。[在线工作台](https://mylys.github.io/checkout-offline-demo/) · [部署记录](https://github.com/mylys/checkout-offline-demo/deployments/github-pages)

## GitHub Pages v2.2.1 · 2026-11-27

- 修复商户列表为空时整个下拉框被禁用的问题。交易商户下拉框现在可直接打开商户 Excel，并可切换到已有商户的环境。当前环境为空且仅导入另一个环境的商户时，自动进入文件指定的环境。空模板会提示填写。兼容常见的中英文环境名、备注表头及含必需列的单工作表。标签页记住环境，刷新后仍需手工重新导入密钥。
- 修复生产环境选中印度尼西亚等国家后，国家预设、商品和买家下拉框只有手工项的问题。国家可自动带出适用币种及语言。资料下拉按国家、币种和支付方式筛选。保存生产资料后立即匹配当前表单，优先按规则填入；无指定规则且该国仅有一套适用资料时自动选中，多套可手选。选择内置示例会切到沙箱；生产下单继续使用自己的真实业务资料。
- Chrome 使用合成工作簿验证了印尼 IDR、127 个生产商户导入与选择、沙箱专用工作簿自动切换、沙箱示例和生产资料切换、雅加达地址联动、刷新清除商户。四种收银台、查单、退款和关单已用拦截响应回归。客户实际 Excel 格式、真实付款与异步通知投递待客户验收。
- 网页及资源缓存版本 v2.2.1，发布至公开仓库 main 根目录；桌面安装包仍为 v2.0.0。[工作台](https://mylys.github.io/checkout-offline-demo/) · [GitHub Pages 部署状态](https://github.com/mylys/checkout-offline-demo/deployments/github-pages)


## GitHub Pages v2.2.0 · 2026-11-27

| 功能 | v2.1.0 | v2.2.0 |
| --- | --- | --- |
| 工作区 | 精简下单表单 | 恢复 8791 的顶部工具栏、支付会话、商品和地址折叠区、订单列表。手机按单栏展示。 |
| 沙箱资料 | 手工填写商品与买家 | 内置 10 个国家／地区、20 套商品及 13 条匹配规则。选新加坡后填入 SGD 和 10 元商品，选 Paynow 后切换至 20 元商品。数量、单价和总额联动。 |
| 支付方式 | 单选 | 按国家与币种筛选、搜索、多选。国家预设可指定默认方式，订单 Excel 可指定多个方式。普通收银台留空时交由网关展示。 |
| 配置导入 | 仅商户表 | 商户 Excel 支持多文件合并、按单文件恢复和订单请求回填。资料 Excel 的八张业务表、支付路由 JSON 均支持模板、预览、保存与导出。 |
| 收银台与订单 | 跳转、内嵌、查单 | 增加 Element SDK、OnePage、日志、退款、退款查询和关单。每笔下单先核对商户、金额和币种，资金变更前重新验签查单。 |

- 两个环境初始商户数均为零。手工导入的签名密钥仅用于当前页面，刷新、离开或清空时释放。原始交易日志与支付令牌仅在页面内存中使用，订单摘要及用户确认保存的资料和路由配置可在同一标签页刷新后读取。生产环境使用真实商户和业务资料，成功与取消回跳默认指向 Pages HTTPS 地址，异步通知填写商户自己的公网 HTTPS 接收地址。
- 已使用 Chrome 和合成凭据验收 127 个商户、选商户签名、冲突导入回滚、订单 Excel 多方式回填、资料 Excel 与路由 JSON 保存、四种收银台、验签查单、退款与关单的拦截响应，以及错误签名和重复发起的处理。桌面 1440 × 900 和手机 390 × 844 对照使用同一笔沙箱表单。两个环境的六个网关接口都接受了来自 Pages 的跨域预检。
- 真实付款、钱包授权和商户异步通知投递由商户使用自己的凭据验收。v2.2.0 已部署至 GitHub Pages，公开首页通过 Chrome 下单流程复测，20 项在线资源与提交文件的 SHA-256 一致。首次加载时待界面就绪后开放操作。配套桌面安装包版本为 v2.0.0。[打开工作台](https://mylys.github.io/checkout-offline-demo/) · [Pages 部署状态](https://github.com/mylys/checkout-offline-demo/deployments/github-pages)
- 截图左侧为 8791 v1.2.0 基线，右侧为 Pages v2.2.0。[桌面对照](docs/parity-desktop-v2.2.0.png) · [手机对照](docs/parity-mobile-v2.2.0.png)


## Pages v2.1.0 · 2026-11-26

- 首页新增免安装的浏览器直连工作台，桌面工作台 v2.0.0 可从右上角进入。生产和沙箱初始均为空，支持多个 Excel 合并、商户选择、空白模板及手工清空。刷新、离开页面或关闭标签页需重新导入。
- 使用 Web Crypto SHA-256 按桌面协议组包、签名和验签，直接访问所选环境的预下单与查询接口。下单前核对商户、金额和币种，支持跳转或内嵌收银台。HTTPS 回跳后可用同一标签页重新导入商户查单。订单摘要使用标签页会话存储，密钥和支付 token 只用于当前页面。异步通知需填写商户自己的 HTTPS 接收端。
- Chrome 使用合成商户及拦截的网关响应验证 127 行导入、双环境切换、原始 UTF-8 签名、取消和重复提交、拒绝无效响应签名、跳转与内嵌组件、验签查单、回跳、清空和手机视口。生产和沙箱均响应 Pages 来源的预下单跨域预检。线上 Chrome 对两个查单接口发出无凭据空请求，均可读取业务拒绝码 102000。真实商户付款、钱包和商户异步通知投递待验证。
- 已从公开仓库 main 根目录部署。公网 Chrome 已复测，13 项网页资源与本地文件逐字节一致。网页和静态资源 v2.1.0，配套桌面安装包 v2.0.0。[网页版](https://mylys.github.io/checkout-offline-demo/) · [本版部署记录](https://github.com/mylys/checkout-offline-demo/actions/runs/45824480888)


## v2.0.0 · 2026-11-26

- GitHub Pages 提供 Windows x64 安装程序、Apple 芯片和 Intel Mac 磁盘映像（macOS 13 起）。工作台自带运行时，首次安装并打开后默认随用户登录启动，可从菜单栏或系统托盘切换。已运行的工作台可在同一页面全窗口使用。[下载入口](https://mylys.github.io/checkout-offline-demo/)
- 移除模拟下单入口。每个工作台进程以空的生产和沙箱商户列表启动。用户手工导入 Excel 后可切换商户，下单前核对商户、金额与币种，由本机签名并发往所选网关。退出进程后清空签名密钥，浏览器刷新保留本次选择。本地保留订单与日志摘要。
- 257 项自动化测试通过，使用本机测试网关验证第 127 个合成商户签名。Apple 芯片 Mac 实测从 DMG 安装、桌面启动、Chrome 导入 127 行、切换并刷新、重启后两个环境恢复为空。Intel Mac 包已挂载校验，Windows 包已解包校验 x64 可执行文件。Windows 和 Intel Mac 真机安装、跨系统登录自启、生产支付与公网异步通知待验证。本版本未使用 Apple Developer ID 公证或 Windows Authenticode 签名。
- 安装包位于 [GitHub Release v2.0.0](https://github.com/mylys/checkout-offline-demo/releases/tag/v2.0.0)。Pages 由公开仓库 main 根目录发布，部署结果见 [GitHub Pages 部署记录](https://github.com/mylys/checkout-offline-demo/deployments/github-pages)。

| 安装包 | SHA-256 |
| --- | --- |
| Checkout-2.0.0-windows-x64.exe | `d85169dfc1d8073cca5d6796aa80990efbadc3dfe4e4ecd1860fc17b85054d53` |
| Checkout-2.0.0-mac-arm64.dmg | `b219106302f379968cace77126ba0bf0fd1fdcc63a16d001c8c93d2eea883037` |
| Checkout-2.0.0-mac-x64.dmg | `ef11bda0b0ff2d4d2c3f966294e1598b5512f240251d52076cfbaa176481e3d5` |

## Pages v1.3.1 · 2026-11-26

- 修复首次访问首页时全窗口等待本机服务的问题。访客可直接使用浏览器内的离线演示和模拟下单。已获本地网络权限的浏览器在后台连接 18791，收到本机就绪通知后才全窗口展示；操作演示时停止自动切换。
- 点击「本地联调」即可查看运行包下载、Mac 与 Windows 启动步骤、连接按钮，或返回演示。已有联调工作区继续支持同页重连和独立窗口。
- 发布目标与产物为 [GitHub Pages 首页](https://mylys.github.io/checkout-offline-demo/) 及其静态资源，由 main 发布。[部署状态](https://github.com/mylys/checkout-offline-demo/deployments/github-pages)。配套运行包为 v1.2.0。
- macOS Chrome 已验证首次访问（本地网络权限待询问、服务不可达）可直接模拟下单，并确认该流程零回环请求、零网络 POST。已验证授权后服务在线时全窗口加载、服务离线时继续演示、手动及自动重连和手机视口。其他浏览器真机及收件人的电脑待验证。

## Pages v1.3.0 · 2026-11-26

- 打开项目首页即在当前标签页连接本机 18791。连接成功后，联调工作区占满浏览器内容区，并随窗口尺寸及手机方向调整。右下角「联调选项」可返回离线演示或打开独立窗口。
- 本机尚未就绪时，页面提供运行包下载和手动重连，在页面可见时自动重试。退出工作区后停止重试。
- 变更仅涉及 Pages 入口与静态资源。配套本地运行包仍为 v1.2.0。部署入口为 [GitHub Pages 首页](https://mylys.github.io/checkout-offline-demo/)，由 main 根目录发布。[部署状态](https://github.com/mylys/checkout-offline-demo/deployments/github-pages)。
- 已使用 macOS Chrome 实测自动内嵌、刷新、退出与重新进入、服务不可达后的自动和手动重连。已校验桌面 1440×900 以及手机视口 390×844、844×390 的工作区边界。其他浏览器的真机权限提示待验证。

## v1.2.0 · 2026-11-26

- 本地联调支持同时或分次合并多个商户 Excel。支付会话可按当前环境选择交易商户，显示商户数，刷新后保留选择，生产二次确认显示商户。需要全量恢复时可在商户设置选择按单份备份的规则恢复。
- 新安装的本地工作区在沙箱和生产环境均为 0 个商户。现有安装沿用本机数据目录。下载包只分发程序和依赖。
- 生产成功、取消回跳默认打开本站的 HTTPS [回跳页](return.html)，可改用商户自己的 HTTPS 地址。异步通知默认留空，需要时填写商户可接收通知的公网 HTTPS 地址。
- 本机 18791 已升级。公开站通过 main 根目录部署到 GitHub Pages，下载产物为 [checkout-local-v1.2.0.zip](downloads/checkout-local-v1.2.0.zip)，SHA-256 为 `4961ae1f5a654c1a289478ae4d2ccc9acdb88aaeddb2642f4b907ce5968b17d2`。[Pages 部署记录](https://github.com/mylys/checkout-offline-demo/deployments/github-pages)。
- 256 项测试通过，含选中第 127 个合成商户向本机测试网关发送并验证签名。macOS Chrome 从发布包验证多文件与连续导入、切换商户和环境、刷新恢复、生产 HTTPS 回跳字段、确认框取消和手机宽度。真实支付及异步通知投递、Windows 和 Linux 启动待验证。

## v1.1.0 · 2026-11-25

- GitHub Pages 首页保留四种模式及桌面、手机布局。新增本地运行包下载、浏览器内加载和独立窗口入口。离线演示支持环境切换、合成资料联动、模拟下单及同标签页订单刷新。
- 本地运行包包含 8791 应用和锁定的生产依赖，默认监听 127.0.0.1:18791。Excel 多商户选择、组包签名、预下单、查单、退款以及 SDK 会话由本机服务处理。macOS 和 Linux 在缺少 Node.js 时下载并校验官方运行时，Windows 使用已安装的 Node.js 22 或更高版本。
- 构建产物为 downloads/checkout-local-v1.1.0.zip，SHA-256 为 7918ba6f37e3074bd14b0174995aafd33b758b193199cbeef218e000c63b41e4。部署在本仓库 main 根目录的 GitHub Pages。已从公网首页加载本机联调台，验证内嵌生产确认与取消。
- 252 项自动化测试通过。Chrome 桌面视口和 390 像素手机视口已验证页面内加载本机应用。使用 127 条合成凭据导入并选择第 127 个商户。以本机 HTTP 测试网关验证生产确认、签名、组包和响应验签。已核对 ZIP 完整性和实际凭据排除情况。
- 待验证项目为用户导入实际凭据后的真实支付和回调、钱包真机流程，以及 Windows/Linux 启动。浏览器限制访问回环地址时，可使用独立窗口。

## 2026-11-25 · 初始离线演示

提交 ad9e635 将 8791 的界面同步到纯浏览器演示站。
