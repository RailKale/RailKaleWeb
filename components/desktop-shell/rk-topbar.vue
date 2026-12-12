<template>
	<!--
		桌面端顶部工具栏

		左侧是当前页标题（跟随导航栏标题），右侧是工具区：
		  · 快速跳转：输入车次 / 车站 / 功能名，回车直接进入
		  · 返回：多级页面时可回到上一页
		页面本身负责内容区，本组件不承载业务逻辑。
	-->
	<view class="rk-topbar" :style="themeStyle">
		<view class="rk-topbar-left">
			<view class="rk-topbar-back" v-if="canBack" @tap="goBack" :title="$t('common.back')">
				<i class="fas fa-chevron-left"></i>
			</view>
			<text class="rk-topbar-title">{{ title }}</text>
			<text class="rk-topbar-sub" v-if="subtitle">{{ subtitle }}</text>
		</view>

		<view class="rk-topbar-right">
			<!-- 快速跳转：回车/点击放大镜执行 -->
			<view class="rk-jump" :class="{ focus: jumpFocus }">
				<i class="fas fa-magnifying-glass rk-jump-icon"></i>
				<input
					class="rk-jump-input"
					v-model="jumpText"
					:placeholder="$t('rk.jumpTitle')"
					placeholder-class="rk-jump-ph"
					confirm-type="search"
					@focus="jumpFocus = true"
					@blur="jumpFocus = false"
					@confirm="doJump"
				/>
				<text class="rk-jump-clear" v-if="jumpText" @tap.stop="jumpText = ''">✕</text>
			</view>
			<slot name="right"></slot>
		</view>
	</view>
</template>

<script>
	import { t as $t } from '@/common/i18n.js'
	import { FEATURES } from '@/common/features.js'
	import { getTelecode } from '@/common/station.js'
	import { openPage, openTrain, openStation, goBack as navBack } from '@/common/nav.js'

	export default {
		name: 'rk-topbar',
		props: {
			/** 当前页标题（调用方传入已翻译文案） */
			title: { type: String, default: '' },
			/** 副标题，可选 */
			subtitle: { type: String, default: '' }
		},
		data() {
			return { jumpText: '', jumpFocus: false, canBack: false }
		},
		mounted() {
			this.refreshCanBack()
			// 页面栈变化后刷新返回按钮
			this._onShowTick = setInterval(() => this.refreshCanBack(), 800)
		},
		beforeDestroy() {
			clearInterval(this._onShowTick)
		},
		methods: {
			refreshCanBack() {
				const stack = typeof getCurrentPages === 'function' ? getCurrentPages() : []
				this.canBack = stack.length > 1
			},
			goBack() {
				navBack()
			},

			/**
			 * 快速跳转
			 *
			 * 判定顺序：功能名 → 车站（查本地站表）→ 其余按车次处理，
			 * 与首页搜索框保持一致，用户不必记两套规则。
			 */
			async doJump() {
				const kw = String(this.jumpText || '').trim()
				if (!kw) return
				const lower = kw.toLowerCase()

				// 1) 功能名（中文或英文标签，包含匹配即可）
				const feat = FEATURES.find(f => {
					const label = f.labelKey ? $t(f.labelKey) : f.label
					return String(label).toLowerCase().indexOf(lower) >= 0 ||
						String(f.label || '').toLowerCase().indexOf(lower) >= 0 ||
						f.path === lower
				})
				if (feat) {
					openPage(feat.path)
					this.jumpText = ''
					return
				}

				// 2) 车站
				let telecode = null
				try { telecode = await getTelecode(kw.replace(/站$/, '')) } catch (e) {}
				if (telecode) {
					this.jumpText = ''
					openStation(kw.replace(/站$/, ''))
					return
				}

				// 3) 其余按车次号处理
				this.jumpText = ''
				openTrain(kw.toUpperCase())
			}
		}
	}
</script>

<style lang="scss">
	.rk-topbar {
		height: var(--rk-topbar-h);
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
		padding: 0 var(--rk-gutter);
		box-sizing: border-box;
		background: rgba(255, 255, 255, 0.86);
		backdrop-filter: blur(18px) saturate(180%);
		-webkit-backdrop-filter: blur(18px) saturate(180%);
		border-bottom: 1px solid var(--separator);
	}

	.rk-topbar-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
	.rk-topbar-back {
		width: 28px; height: 28px;
		display: flex; align-items: center; justify-content: center;
		border-radius: 8px;
		color: var(--secondary);
		cursor: pointer;
		font-size: 12px;
		flex-shrink: 0;
	}
	.rk-topbar-back:hover { background: var(--fill); color: var(--label); }
	.rk-topbar-title {
		font-size: 17px;
		font-weight: 700;
		color: var(--label);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.rk-topbar-sub { font-size: 12px; color: var(--secondary); white-space: nowrap; }

	.rk-topbar-right { display: flex; align-items: center; gap: 10px; }

	/* 快速跳转框 */
	.rk-jump {
		display: flex;
		align-items: center;
		gap: 8px;
		width: 260px;
		height: 34px;
		padding: 0 10px;
		box-sizing: border-box;
		background: var(--fill);
		border: 1px solid transparent;
		border-radius: 9px;
		transition: border-color 0.15s ease, background 0.15s ease;
	}
	.rk-jump.focus { background: var(--card); border-color: var(--theme-border); }
	.rk-jump-icon { font-size: 12px; color: var(--secondary); }
	.rk-jump-input {
		flex: 1;
		min-width: 0;
		font-size: 13px;
		color: var(--label);
		background: transparent;
		border: none;
		outline: none;
	}
	.rk-jump-ph { color: var(--secondary); font-size: 13px; }
	.rk-jump-clear {
		font-size: 11px;
		color: var(--secondary);
		cursor: pointer;
		padding: 0 2px;
	}
	.rk-jump-clear:hover { color: var(--label); }
</style>
