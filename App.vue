<script>
	import { applyTheme, applyUiFont } from '@/common/settings.js'
	import { updateNavigationTitles, updateTabBarText } from '@/common/i18n.js'

	/**
	 * RailLog 授权回调（仅 H5）
	 *
	 * 授权页会带上 code 与 state 回跳到 redirect_uri，
	 * 页面地址形如 /#/pages/oauth-callback/oauth-callback?code=...&state=...，
	 * 由授权回调页自行完成换取令牌的流程。
	 *
	 * 注意：H5 场景下不需要监听 scheme 唤起（那是 App 的能力），
	 * 这里只在启动时把地址栏里残留的回调参数交给回调页处理一次。
	 */

	/** 取地址栏中的回调参数（hash 与 search 都要看） */
	function launchQuery() {
		try {
			const href = String(window.location.href || '')
			const q = href.indexOf('?')
			return q >= 0 ? href.slice(q + 1) : ''
		} catch (e) {}
		return ''
	}

	/**
	 * 桌面客户端（Electron 壳）的视口适配
	 *
	 * 1) 真实可视高度写进 --rk-vh：无边框窗口最大化时 100vh 会比可视区多出
	 *    标题栏高度，导致页面底部被裁掉；这里以 visualViewport 为准统一供货。
	 * 2) 标记 html.is-rk-desktop：让全局样式把页面容器撑满窗口，
	 *    配合 uni-page 的尺寸变化通知，侧栏与顶栏才能始终贴边。
	 */
	function isDesktopShell() {
		try {
			return !!(typeof window !== 'undefined' && window.native && window.native.isElectron)
		} catch (e) {
			return false
		}
	}

	function applyDesktopViewport() {
		try {
			const root = document.documentElement
			const vv = window.visualViewport
			const h = Math.round((vv && vv.height) || window.innerHeight || root.clientHeight || 0)
			if (h > 0) root.style.setProperty('--rk-vh', h + 'px')
		} catch (e) {}
	}

	function setupDesktopViewport() {
		if (!isDesktopShell()) return
		try {
			document.documentElement.classList.add('is-rk-desktop')
		} catch (e) {}
		applyDesktopViewport()
		let raf = 0
		const onResize = () => {
			cancelAnimationFrame(raf)
			raf = requestAnimationFrame(applyDesktopViewport)
		}
		window.addEventListener('resize', onResize)
		if (window.visualViewport) {
			window.visualViewport.addEventListener('resize', onResize)
			window.visualViewport.addEventListener('scroll', onResize)
		}
	}

	export default {
		onLaunch: function() {
			setupDesktopViewport()
			// 语言切换后刷新导航栏标题
			try {
				uni.$on('locale-changed', () => {
					setTimeout(() => { updateNavigationTitles(); updateTabBarText() }, 50)
				})
			} catch (e) {}
			// 应用持久化的主题色
			if (this.$store && this.$store.state.settings) {
				applyTheme(this.$store.state.settings.themeColor)
			}
			// 应用持久化的界面字体（刷新后保持选择）
			if (this.$store && this.$store.state.settings) {
				applyUiFont(this.$store.state.settings.uiFont || 'default')
			}
			// 授权页直接回跳到根地址时，把参数转给授权回调页
			const q = launchQuery()
			if (q && /(^|&)code=/.test(q) && typeof window !== 'undefined' && !/oauth-callback/.test(window.location.hash)) {
				uni.reLaunch({ url: '/pages/oauth-callback/oauth-callback?' + q })
			}
		},
		onShow: function() {
			if (isDesktopShell()) applyDesktopViewport()
			// 确保页面 DOM 就绪后主题色仍生效
			if (this.$store && this.$store.state.settings) {
				applyTheme(this.$store.state.settings.themeColor)
			}
		},
		globalData: { test: '' }
	}
</script>

<style lang="scss">
	@import '@/uni_modules/uni-scss/index.scss';
	@import './common/uni.css';
	@import '@/static/customicons.css';
	@import '@/static/fontawesome/fontawesome-all.css';

	:root {
		--font: -apple-system, BlinkMacSystemFont, 'SF Pro Display', 'SF Pro Text', 'PingFang SC', 'Microsoft YaHei', sans-serif;

		/* ===== 主题色令牌 =====
		 * 仅用于 UI 装饰：图标、按钮、分区、选中态、链接。
		 * 由「设置 → 主题色」决定，运行时由 applyTheme / themeStyle 覆写。
		 *
		 * 注意：状态色、线路色等「语义色」（车站大屏状态、地图线路、
		 * 报警/错误提示）不在此列，必须保持各自原值 —— 那是信息，不是配色。
		 */
		--blue: #3B7DD8;          /* 主题色（历史变量名，等价于 --theme） */
		--theme: #3B7DD8;
		--theme-text: #3B7DD8;    /* 白底上可读的主题色（图标 / 文字） */
		--theme-strong: #0062cc;
		--theme-soft: #cce4ff;
		--theme-softer: #ebf4ff;
		--theme-border: rgba(0, 122, 255, 0.22);
		--theme-fill: rgba(0, 122, 255, 0.08);
		--theme-fill-strong: rgba(0, 122, 255, 0.14);

		/* ===== 中性色（浅色底 / 文字 / 分隔线）===== */
		--bg: #f2f2f7;
		--card: #ffffff;
		--card2: #f8f8fa;
		--label: #1c1c1e;
		--secondary: #8e8e93;
		--separator: rgba(60, 60, 67, 0.08);
		--fill: #f5f7fa;
		--radius: 14px;

		/* ===== 桌面端布局令牌 =====
		 * 侧栏宽度、顶栏高度、内容区最大宽度。
		 * 由 components/desktop-shell 消费，页面样式据此决定留白。
		 */
		--rk-sidebar-w: 236px;
		--rk-topbar-h: 56px;
		--rk-content-max: 1240px;
		--rk-gutter: 28px;
	}

	page {
		font-family: var(--font);
		background-color: var(--bg);
		color: var(--label);
		font-size: 15px;
		line-height: 1.5;
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
	}

	/* iOS-style translucent nav bar */
	uni-page-head {
		background: rgba(255, 255, 255, 0.72) !important;
		backdrop-filter: blur(20px) saturate(180%) !important;
		-webkit-backdrop-filter: blur(20px) saturate(180%) !important;
		border-bottom: 0.5px solid rgba(60, 60, 67, 0.08) !important;
	}

	uni-page-head .uni-page-head {
		background: transparent !important;
	}

	/* Page body */
	uni-page-body {
		background-color: var(--bg) !important;
		min-height: 100% !important;
		height: auto !important;
	}

	/* iOS-style cards */
	.card {
		background: var(--card);
		border-radius: var(--radius);
		padding: 16px;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
		margin-bottom: 16px;
	}

	/* iOS-style pill button */
	.btn-pill {
		background: var(--theme);
		color: #fff;
		border: none;
		border-radius: 25px;
		padding: 12px 28px;
		font-size: 15px;
		font-weight: 500;
		cursor: pointer;
		transition: opacity 0.2s;
	}
	.btn-pill:active { opacity: 0.7; }

	/* iOS-style separator */
	.separator {
		height: 0.5px;
		background: var(--separator);
		margin: 0 16px;
	}

	/* ===== 桌面端（H5 宽屏）：隐藏 uni 原生页面头与底部 tabBar =====
	 * 宽屏由 components/desktop-shell 提供侧栏与顶部工具栏，
	 * 页面根节点会带上 .shell-active 作为标记。
	 */
	/* tabBar 是 uni-app 的直接子节点，与 uni-page 同级 */
	uni-app:has(uni-page uni-page-body > .shell-active) > uni-tabbar {
		display: none !important;
	}
	/* 页面头占位条（uni-page-head）由外壳替代；它和外壳不是兄弟节点，
	 * 用 :has() 以「页面内存在外壳」为条件精确隐藏，避免影响窄屏。
	 */
	uni-page:has(> uni-page-wrapper uni-page-body > .shell-active) > uni-page-head {
		display: none !important;
	}
	/* uni 给页面容器预留了 44px 页面头高度，宽屏下页面头已隐藏，需要补齐 */
	uni-page:has(.shell-active) > uni-page-wrapper {
		height: 100% !important;
	}
	.shell-active uni-page-body {
		height: 100%;
		min-height: 0;
	}
	/* H5 宽屏不使用底部 tabBar，去掉对应的底部留白 */
	.shell-active uni-app,
	uni-app:has(.shell-active) > uni-page {
		height: 100% !important;
	}

	/* ===== 桌面客户端（Electron 壳）=====
	 * 窗口为无边框自绘标题栏：页面容器必须撑满窗口、不能出现页面级滚动
	 * （否则侧栏/顶栏会随内容滚走，且窗口内容区高度与 100vh 不一致）。
	 * 高度令牌 --rk-vh 由 App.vue 的 setupDesktopViewport 实时写入。
	 */
	html.is-rk-desktop,
	html.is-rk-desktop body {
		height: 100% !important;
		overflow: hidden;
		background: var(--bg);
	}
	html.is-rk-desktop body,
	html.is-rk-desktop #app,
	html.is-rk-desktop uni-app,
	html.is-rk-desktop uni-app > uni-page:not([style*="display: none"]),
	html.is-rk-desktop uni-page > uni-page-wrapper {
		height: var(--rk-vh, 100vh) !important;
		overflow: hidden;
	}
	html.is-rk-desktop uni-page-body {
		height: 100% !important;
		overflow: hidden !important;
		min-height: 0 !important;
	}
	/* 桌面客户端不显示底部 tabBar（入口在侧栏）；宽屏与窄屏都用侧栏导航 */
	html.is-rk-desktop uni-tabbar,
	html.is-rk-desktop .uni-tabbar {
		display: none !important;
	}
	/* 自绘导航栏 / 页面头占位在桌面客户端里由窗口标题条替代 */
	html.is-rk-desktop uni-page-head,
	html.is-rk-desktop .uni-page-head,
	html.is-rk-desktop .uni-placeholder {
		display: none !important;
	}

	/* ===== 桌面端（H5 宽屏）滚动条与点击反馈 =====
	 * 桌面浏览器鼠标悬停要有反馈，触屏的 :active 缩放在桌面上很突兀。
	 */
	@media (min-width: 900px) {
		::-webkit-scrollbar { width: 10px; height: 10px; }
		::-webkit-scrollbar-thumb {
			background: rgba(60, 60, 67, 0.22);
			border-radius: 8px;
			border: 3px solid transparent;
			background-clip: content-box;
		}
		::-webkit-scrollbar-thumb:hover { background-color: rgba(60, 60, 67, 0.38); background-clip: content-box; }
		::-webkit-scrollbar-track { background: transparent; }
	}
</style>
