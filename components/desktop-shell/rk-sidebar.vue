<template>
	<!--
		桌面端左侧导航栏

		仅在 H5 宽屏（>= 900px）显示，窄屏由底部 tabBar 承载同样的三个入口。
		内容与首页、分区页共用 common/features.js，功能增删只需要改那一处。

		用法：
		  <desktop-shell> ... 页面内容 ... </desktop-shell>
		（页面不需要单独引用本组件，desktop-shell 已经包好了）
	-->
	<view class="rk-sidebar" :style="themeStyle">
		<!-- 品牌区：点击回首页 -->
		<view class="rk-brand" @tap="goHome">
			<image class="rk-brand-logo" src="/static/icon_next.png" mode="aspectFit"></image>
			<view class="rk-brand-text">
				<text class="rk-brand-name">{{ $t('app.name') }}</text>
				<text class="rk-brand-sub">RailKale: Next</text>
			</view>
		</view>

		<scroll-view class="rk-nav-scroll" scroll-y>
			<view class="rk-nav-group">
				<view
					class="rk-nav-item"
					:class="{ active: isHome }"
					@tap="goHome"
				>
					<i class="fas fa-house rk-nav-icon"></i>
					<text class="rk-nav-text">{{ $t('tabbar.home') }}</text>
				</view>
			</view>

			<!-- 按分区罗列全部功能 -->
			<view class="rk-nav-group" v-for="sec in sections" :key="sec.id">
				<view class="rk-nav-title">
					<i class="fas rk-nav-title-icon" :class="sec.icon"></i>
					<text>{{ sec.titleKey ? $t(sec.titleKey) : sec.title }}</text>
				</view>
				<view
					class="rk-nav-item"
					v-for="f in featuresOf(sec)"
					:key="f.id"
					:class="{ active: current === f.path }"
					@tap="goFeature(f)"
				>
					<i class="fas rk-nav-icon" :class="f.icon"></i>
					<text class="rk-nav-text">{{ f.labelKey ? $t(f.labelKey) : f.label }}</text>
				</view>
			</view>

			<view class="rk-nav-group">
				<view class="rk-nav-title">
					<i class="fas fa-gear rk-nav-title-icon"></i>
					<text>{{ $t('rk.account') }}</text>
				</view>
				<view class="rk-nav-item" :class="{ active: current === 'operation-share' }" @tap="goPage('operation-share')">
					<i class="fas fa-camera-retro rk-nav-icon"></i>
					<text class="rk-nav-text">{{ $t('feature.operationShare') }}</text>
				</view>
				<view class="rk-nav-item" :class="{ active: current === 'raillog' }" @tap="goPage('raillog')">
					<i class="fas fa-user-shield rk-nav-icon"></i>
					<text class="rk-nav-text">{{ $t('raillog.title') }}</text>
				</view>
				<view class="rk-nav-item" :class="{ active: current === 'settings' }" @tap="goPage('settings')">
					<i class="fas fa-sliders rk-nav-icon"></i>
					<text class="rk-nav-text">{{ $t('settings.title') }}</text>
				</view>
			</view>
		</scroll-view>

		<!-- 底部：我的 / 路网地图（原 tabBar 的第 2、3 项） -->
		<view class="rk-sidebar-foot">
			<view class="rk-nav-item" :class="{ active: current === 'rail-network-map' }" @tap="switchTab('rail-network-map')">
				<i class="fas fa-map rk-nav-icon"></i>
				<text class="rk-nav-text">{{ $t('feature.railNetworkMap') }}</text>
			</view>
			<view class="rk-nav-item" :class="{ active: current === 'mine' }" @tap="switchTab('mine')">
				<i class="fas fa-user rk-nav-icon"></i>
				<text class="rk-nav-text">{{ $t('tabbar.mine') }}</text>
			</view>
		</view>
	</view>
</template>

<script>
	import { SECTIONS, getFeaturesByIds } from '@/common/features.js'
	import { openPage } from '@/common/nav.js'

	export default {
		name: 'rk-sidebar',
		props: {
			/** 当前页面路由名，如 'home' / 'train-query'，用于高亮 */
			current: { type: String, default: '' }
		},
		data() {
			return { sections: SECTIONS }
		},
		computed: {
			isHome() { return this.current === 'home' }
		},
		methods: {
			/** 分区下挂的功能对象（形状与 FEATURES 一致） */
			featuresOf(sec) {
				return getFeaturesByIds(sec.features)
			},
			/** 通知外层（窄屏抽屉需要在跳转后收起自己） */
			emitNav() {
				this.$emit('nav')
			},
			goHome() {
				openPage('home')
				this.emitNav()
			},
			/** 路网地图与「我的」是 tabBar 页，必须用 switchTab（交由 nav.js 判断） */
			switchTab(name) {
				openPage(name)
				this.emitNav()
			},
			goFeature(f) {
				openPage(f.path)
				this.emitNav()
			},
			goPage(path) {
				openPage(path)
				this.emitNav()
			}
		}
	}
</script>

<style lang="scss">
	.rk-sidebar {
		width: var(--rk-sidebar-w);
		flex-shrink: 0;
		height: 100%;
		flex: 0 0 auto;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		background: var(--card);
		border-right: 1px solid var(--separator);
	}

	/* ===== 品牌 =====
	 * 系统标题栏负责窗口按钮与拖动，这里不再留标题栏空区：
	 * 品牌区就是侧栏的第一行，高度由内容决定、不参与拉伸。
	 */
	.rk-brand {
		display: flex;
		align-items: center;
		gap: 10px;
		flex: 0 0 auto;
		padding: 18px 18px 16px;
		cursor: pointer;
		user-select: none;
	}
	.rk-brand-logo {
		width: 34px;
		height: 34px;
		border-radius: 9px;
		flex: 0 0 auto;
		display: block;
	}
	.rk-brand-text { display: flex; flex-direction: column; min-width: 0; }
	.rk-brand-name {
		font-size: 15px; font-weight: 700; color: var(--label);
		white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
	}
	.rk-brand-sub { font-size: 11px; color: var(--secondary); letter-spacing: 0.2px; }

	/* ===== 导航列表 ===== */
	.rk-nav-scroll { flex: 1 1 auto; min-height: 0; padding: 0 10px 10px; box-sizing: border-box; }
	.rk-nav-group { margin-bottom: 14px; }
	.rk-nav-title {
		display: flex; align-items: center; gap: 7px;
		padding: 6px 10px 6px;
		font-size: 11px; font-weight: 600;
		color: var(--secondary);
		letter-spacing: 0.4px;
		text-transform: uppercase;
		cursor: default;
	}
	.rk-nav-title-icon { font-size: 11px; color: var(--secondary); opacity: 0.8; }

	.rk-nav-item {
		display: flex; align-items: center; gap: 10px;
		height: 36px;
		padding: 0 10px;
		border-radius: 9px;
		cursor: pointer;
		transition: background 0.15s ease, color 0.15s ease;
		user-select: none;
	}
	.rk-nav-item:hover { background: var(--fill); }
	.rk-nav-icon {
		width: 18px;
		font-size: 14px;
		text-align: center;
		color: var(--secondary);
		transition: color 0.15s ease;
	}
	.rk-nav-text {
		font-size: 13.5px;
		color: var(--label);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	/* 选中态：主题色淡底 + 主题色文字 */
	.rk-nav-item.active { background: var(--theme-fill); }
	.rk-nav-item.active:hover { background: var(--theme-fill-strong); }
	.rk-nav-item.active .rk-nav-text { color: var(--theme-text); font-weight: 600; }
	.rk-nav-item.active .rk-nav-icon { color: var(--theme); }

	/* ===== 底部固定项 ===== */
	.rk-sidebar-foot {
		flex-shrink: 0;
		padding: 10px;
		border-top: 1px solid var(--separator);
	}
</style>
