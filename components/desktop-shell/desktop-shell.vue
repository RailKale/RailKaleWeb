<template>
	<!--
		桌面端页面外壳（H5）

		宽屏（>= 900px）：左侧固定导航 + 顶部工具栏 + 右侧可滚动内容区。
		窄屏：不渲染侧栏与工具栏，内容按原移动端布局铺满，底部仍是原生 tabBar。

		用法（页面模板最外层）：
		  <rk-desktop-shell page="home" :title="$t('app.name')"> 页面内容 </rk-desktop-shell>

		props.page   页面路由名（用于高亮侧栏），一般与目录名一致
		props.title  顶部工具栏标题；不传则由页面自行调用 uni.setNavigationBarTitle，
		             外壳会在路由变化时自动读取导航栏标题（因此在 H5 上 title 可省略）
	-->
	<view
		class="rk-desktop-shell"
		:class="{ 'is-wide': isWide, 'is-chrome-hidden': chromeHidden, 'shell-active': isWide, 'is-immersive': immersive, 'is-desktop': isDesktop }"
	>
		<!-- 宽屏侧栏 -->
		<rk-sidebar v-if="isWide && !chromeHidden" :current="pageKey" />

		<!-- 桌面客户端窄屏：侧栏改为抽屉（窗口变窄时导航不能凭空消失） -->
		<template v-if="isDesktop && !isWide">
			<view class="rk-drawer-mask" v-if="drawerOpen" @tap="drawerOpen = false"></view>
			<view class="rk-drawer" :class="{ open: drawerOpen }">
				<rk-sidebar :current="pageKey" @nav="drawerOpen = false" />
			</view>
		</template>

		<view class="rk-desktop-main">
			<!-- 宽屏顶部工具栏（沉浸模式不渲染） -->
			<rk-topbar v-if="isWide && !chromeHidden && !immersive" :title="barTitle" :subtitle="barSubtitle" />

			<!-- 桌面客户端窄屏：系统标题栏负责拖动与窗口按钮，这里只留侧栏抽屉入口 -->
			<view class="rk-winbar" v-if="isDesktop && !isWide && !immersive">
				<view class="rk-drawer-toggle" :title="$t('common.menu')" @tap="drawerOpen = !drawerOpen">
					<i class="fas fa-bars"></i>
				</view>
			</view>

			<!-- 侧栏/顶栏隐藏后的恢复按钮（沉浸模式下给一个退出口） -->
			<view class="rk-restore" v-if="isWide && chromeHidden" @tap="chromeHidden = false">
				<i class="fas fa-bars"></i>
			</view>

			<view class="rk-desktop-body" :class="{ 'is-wide-body': isWide }">
				<view class="rk-desktop-content" :class="{ 'is-wide-content': isWide }">
					<slot></slot>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { t, NAV_TITLES } from '@/common/i18n.js'
	import pagesJson from '@/pages.json'
	import rkSidebar from './rk-sidebar.vue'
	import rkTopbar from './rk-topbar.vue'

	/** 进入桌面布局的宽度阈值，与 App.vue / 页面样式里的媒体查询保持一致 */
	const WIDE = 900

	/**
	 * 路由 → 标题
	 *
	 * 优先用 i18n 标题表（可随语言切换），未登记的页面回退 pages.json 里的静态标题。
	 * 注意不要用 __uniConfig.pages：H5 运行时只会保留带 style 的页面，信息不全。
	 */
	function titleOfRoute(route) {
		if (!route) return ''
		const key = NAV_TITLES[route]
		if (key) return t(key)
		const found = (pagesJson.pages || []).find(p => '/' + p.path === route)
		return (found && found.style && found.style.navigationBarTitleText) || ''
	}

	export default {
		name: 'rk-desktop-shell',
		components: { rkSidebar, rkTopbar },
		props: {
			/** 页面路由名，用于侧栏高亮 */
			page: { type: String, default: '' },
			/** 顶部标题；省略时自动取当前页的导航栏标题 */
			title: { type: String, default: '' },
			subtitle: { type: String, default: '' },
			/**
			 * 沉浸模式：保留侧栏，不渲染顶部工具栏与内容留白。
			 * 用于地图、测速、编辑器这类需要占满内容区的页面。
			 */
			immersive: { type: Boolean, default: false }
		},
		data() {
			return {
				isWide: false,
				chromeHidden: false,
				navTitle: '',
				isDesktop: false,
				drawerOpen: false
			}
		},
		computed: {
			pageKey() {
				if (this.page) return this.page
				try {
					const stack = getCurrentPages()
					const route = (stack[stack.length - 1] || {}).route || ''
					const m = route.match(/pages\/([^/]+)\//)
					return m ? m[1] : ''
				} catch (e) {
					return ''
				}
			},
			barTitle() {
				return this.title || this.navTitle || this.routeTitle()
			},
			barSubtitle() {
				return this.subtitle
			}
		},
		mounted() {
			this.updateWidth()
			this.detectDesktop()
			if (typeof window !== 'undefined') {
				window.addEventListener('resize', this.updateWidth)
			}
			this.syncNavTitle()
		},
		beforeDestroy() {
			if (typeof window !== 'undefined') {
				window.removeEventListener('resize', this.updateWidth)
			}
			if (this._localeHandler) uni.$off('locale-changed', this._localeHandler)
		},
		methods: {
			/** 是否运行在桌面客户端（Electron 壳）里；窗口 chrome 由系统标题栏负责 */
			detectDesktop() {
				try {
					const n = typeof window !== 'undefined' ? window.native : null
					this.isDesktop = !!(n && n.isElectron)
				} catch (e) {
					this.isDesktop = false
				}
			},
			/** 当前路由的标题（渲染期兜底，保证首帧就有文字） */
			routeTitle() {
				try {
					const stack = typeof getCurrentPages === 'function' ? getCurrentPages() : []
					const cur = stack[stack.length - 1]
					const route = cur && cur.route ? '/' + cur.route : ''
					if (!route) return ''
					return titleOfRoute(route)
				} catch (e) {
					return ''
				}
			},
			updateWidth() {
				if (typeof window === 'undefined') return
				const w = window.innerWidth || document.documentElement.clientWidth || 0
				this.isWide = w >= WIDE
				if (this.isWide) this.drawerOpen = false
			},
			/**
			 * 同步导航栏标题
			 *
			 * 页面通过 uni.setNavigationBarTitle 设置的标题会落到 $route.meta，
			 * 这里读出来展示在顶部工具栏上；页面切语言后也会重新读一次。
			 */
			syncNavTitle() {
				/**
				 * 标题来源优先级：
				 *   1) 页面实例的 $page.meta.navigationBar.titleText（setNavigationBarTitle 会更新它）
				 *   2) 路由 meta 的窗口配置
				 * 页面实例的 $page 由框架注入，比 $root.$route 稳定得多。
				 */
				const read = () => {
					let title = ''
					try {
						const page = this.$page || {}
						const meta = page.meta || {}
						title = (meta.navigationBar && meta.navigationBar.titleText) || meta.title || ''
					} catch (e) {}
					if (!title) {
						try {
							const rmeta = this.$root && this.$root.$route && this.$root.$route.meta
							title = (rmeta && rmeta.navigationBar && rmeta.navigationBar.titleText) || ''
						} catch (e) {}
					}
					// 兜底：按当前路由取标题
					//   1) i18n 标题表（多数页面在此登记）
					//   2) pages.json 里的静态标题（未登记的页面）
					if (!title) {
						try {
							const stack = getCurrentPages()
							const cur = stack[stack.length - 1]
							const route = cur && cur.route ? '/' + cur.route : ''
							title = titleOfRoute(route)
						} catch (e) {}
					}
					if (title) this.navTitle = title
				}
				read()
				setTimeout(read, 30)
				setTimeout(read, 300)
				this._localeHandler = read
				uni.$on('locale-changed', read)
			}
		}
	}
</script>

<style lang="scss">
	.rk-desktop-shell {
		display: flex;
		width: 100%;
		min-height: 100vh;
		background: var(--bg);
	}

	.rk-desktop-main {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		/* 宽屏时占满视口高度，内容区独立滚动，侧栏与顶栏固定不动 */
	}

	.rk-desktop-body {
		flex: 1;
		min-height: 0;
		width: 100%;
	}

	.rk-desktop-content {
		width: 100%;
		box-sizing: border-box;
	}

	/* ===== 宽屏 ===== */
	.rk-desktop-shell.is-wide {
		height: 100vh;
		overflow: hidden;
	}
	.rk-desktop-shell.is-wide .rk-desktop-main { height: 100vh; }
	.rk-restore {
		position: fixed;
		left: 14px;
		top: 12px;
		z-index: 1000;
		width: 34px;
		height: 34px;
		border-radius: 9px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--card);
		box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
		color: var(--secondary);
		cursor: pointer;
	}
	/* 沉浸模式：内容区顶到左上角，页面内部自行处理留白 */
	.rk-desktop-shell.is-wide.is-chrome-hidden .rk-desktop-body { height: 100vh; }

	/* 宽屏内容区：居中、留白、最大宽度 */
	.rk-desktop-content.is-wide-content {
		max-width: var(--rk-content-max);
		margin: 0 auto;
		padding: var(--rk-gutter);
		padding-bottom: 64px;
	}

	/* ===== 宽屏：外壳占满 uni 页面给的区域，由内容区内部滚动 =====
	 * 高度用 100% 而不是 100vh：uni 的 uni-page-body 有自己的高度计算，
	 * 用 100vh 会让外壳从页面顶部溢出（顶部留白/被裁切）。
	 * 同时清掉页面自身给根节点加的 min-height:100vh，避免把外壳撑出屏幕。
	 */
	/* 高度用 100vh：uni-page-body 的高度由内容决定（不是定高容器），
	 * 用 height:100% 会退化为「按内容撑开」，导致内容区被压缩。
	 */
	.rk-desktop-shell.is-wide {
		height: 100vh;
		min-height: 100vh;
		max-height: 100vh;
		overflow: hidden;
		align-items: stretch;
	}
	.rk-desktop-shell.is-wide > .rk-desktop-main {
		height: 100vh;
		min-height: 0;
		overflow: hidden;
	}
	.rk-desktop-shell.is-wide > .rk-desktop-main > .rk-desktop-body > .rk-desktop-content > * {
		min-height: 0 !important;
	}
	.rk-desktop-shell.is-wide .rk-desktop-body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		-webkit-overflow-scrolling: touch;
	}
	/* 沉浸模式：内容区不留白，页面自己铺满 */
	.rk-desktop-shell.is-wide.is-immersive .rk-desktop-content.is-wide-content {
		max-width: none;
		padding: 0;
		height: 100%;
	}
	.rk-desktop-shell.is-wide.is-immersive .rk-desktop-content > view:first-child {
		height: 100%;
	}

	/* 页面自身的首屏留白改由外壳统一控制，避免出现「标题被顶出工具栏」的双重顶部间距 */
	.rk-desktop-shell.is-wide .rk-desktop-content > view:first-child {
		padding-top: 0;
		margin-top: 0;
	}

	/* 宽屏下隐藏 uni 自带页面头的占位条（由自绘顶部工具栏替代）
	 * 占位条在页面头之后、与外壳同级，必须用相邻选择器命中。
	 */
	.rk-desktop-shell.is-wide > .uni-placeholder { display: none !important; }
	.rk-desktop-shell.is-wide + .uni-placeholder { display: none !important; }

	/* ===== 桌面客户端（Electron 壳）=====
	 * 窗口是无边框自绘标题栏：内容顶到窗口最上沿，
	 * 侧栏品牌区与顶部工具栏本身就是标题栏的一部分（左侧已为 macOS 三色按钮让位）。
	 */
	.rk-desktop-shell.is-desktop {
		position: fixed;
		inset: 0;
		width: 100%;
		height: var(--rk-vh, 100vh);
		max-height: var(--rk-vh, 100vh);
		/* 窗口边缘圆角之外不应露出页面底色 */
		overflow: hidden;
	}
	.rk-desktop-shell.is-desktop > .rk-desktop-main {
		height: 100%;
		min-height: 0;
		overflow: hidden;
	}
	/* 桌面端的滚动交给内容区：滚动条不贴窗口边缘，也不影响侧栏与顶栏 */
	.rk-desktop-shell.is-desktop .rk-desktop-body {
		flex: 1;
		min-height: 0;
		overflow-y: auto;
		overflow-x: hidden;
		overscroll-behavior: contain;
	}
	/* 沉浸模式（地图 / 测速 / 编辑器）：内容区铺满 */
	.rk-desktop-shell.is-desktop .rk-desktop-body.is-immersive {
		overflow: hidden;
	}
	/* 桌面客户端窄屏：只放一个抽屉入口（窗口拖动与按钮交给系统标题栏） */
	.rk-winbar {
		position: relative;
		flex-shrink: 0;
		height: 36px;
		display: flex;
		align-items: center;
		background: var(--card);
		border-bottom: 1px solid var(--separator);
	}
	.rk-drawer-toggle {
		width: 40px;
		height: 36px;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 13px;
		color: var(--secondary);
		cursor: pointer;
	}
	.rk-drawer-toggle:hover { background: var(--fill); color: var(--label); }

	/* 窄屏抽屉：与侧栏同宽，从左侧滑出 */
	.rk-drawer {
		position: fixed;
		left: 0;
		top: 0;
		bottom: 0;
		width: var(--rk-sidebar-w);
		z-index: 1003;
		transform: translateX(-101%);
		transition: transform 0.2s ease;
		box-shadow: 0 0 24px rgba(0, 0, 0, 0.18);
	}
	.rk-drawer.open { transform: translateX(0); }
	.rk-drawer-mask {
		position: fixed;
		inset: 0;
		z-index: 1002;
		background: rgba(0, 0, 0, 0.28);
	}
</style>
