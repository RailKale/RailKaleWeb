<template>
	<rk-desktop-shell page="mine" :title="$t('tabbar.mine')">
	<view class="page" :style="themeStyle">

		<!-- Profile -->
		<view class="profile-card">
			<view class="avatar"><image class="avatar-img" :src="appIconImg" mode="aspectFill"></image></view>
			<view class="profile-info">
				<text class="profile-name">{{ $t('app.name') }}</text>
				<text class="profile-en">RailKale: Next</text>
				<text class="profile-version">v{{version}}</text>
			</view>
		</view>

		<!-- Section 1: Settings -->
		<view class="group">
			<view class="row" @tap="goToPage('settings')">
				<view class="row-left"><i class="fas fa-sliders-h row-icon" :style="{color: themeColor}"></i><text class="row-label">{{ $t('settings.title') }}</text></view>
				<text class="row-value">{{ layoutName }}</text>
				<text class="row-arrow">›</text>
			</view>
		</view>

		<!-- Section 2: Tools -->
		<view class="group">
			<view class="row" @tap="goToPage('station-code')">
				<view class="row-left"><i class="fas fa-search row-icon" :style="{color: themeColor}"></i><text class="row-label">{{ $t('mine.stationCode') }}</text></view>
				<text class="row-arrow">›</text>
			</view>
			<view class="row" @tap="goToPage('souvenir-ticket')">
				<view class="row-left"><i class="fas fa-ticket-alt row-icon" style="color:#ff9500"></i><text class="row-label">{{ $t('mine.souvenirTicket') }}</text></view>
				<text class="row-arrow">›</text>
			</view>
		</view>

		<!-- Section 3: Info -->
		<view class="group">
			<view class="row">
				<view class="row-left"><i class="fas fa-database row-icon" style="color:#8e8e93"></i><text class="row-label">{{ $t('mine.dataSource') }}</text></view>
				<text class="row-value">{{ $t('mine.ownData') }}</text>
			</view>
			<!-- 合作伙伴：进入独立页面查看 -->
			<view class="row" @tap="openPartners">
				<view class="row-left">
					<i class="fas fa-handshake row-icon" style="color:#8e8e93"></i>
					<text class="row-label">{{ $t('mine.partners') }}</text>
				</view>
				<view class="partner-preview">
					<image class="partner-mini" src="/static/partners/raillog.png" mode="aspectFill"></image>
					<image class="partner-mini" src="/static/partners/railtrack.jpg" mode="aspectFill"></image>
					<text class="row-arrow">›</text>
				</view>
			</view>

			<view class="row" @tap="showAbout">
				<view class="row-left"><i class="fas fa-info-circle row-icon" :style="{color: themeColor}"></i><text class="row-label">{{ $t('mine.about') }}</text></view>
				<text class="row-arrow">›</text>
			</view>
			<!-- 版本更新：App 端与桌面客户端显示（网页刷新即更新，H5 不显示） -->
			<view class="row" v-if="updateSupported" @tap="goUpdate">
				<view class="row-left"><i class="fas fa-rotate row-icon" :style="{color: themeColor}"></i><text class="row-label">{{ $t('update.title') }}</text></view>
				<text class="row-value new-ver" v-if="newVersion">{{ $t('settings.versionNew') }} {{ newVersion.verName }}</text>
				<text class="row-arrow">›</text>
			</view>
		</view>
		<app-modal ref="modal" />
	</view>
	</rk-desktop-shell>
</template>

<script>
	import { t as $t } from '@/common/i18n.js'

	import { version } from '@/common/version.js'
	import { APP_ICONS, getCurrentIconId } from '@/common/app-icon.js'
	import { openPage } from '@/common/nav.js'
	import { isUpdateSupported, checkNewVersion } from '@/common/update.js'
	export default {
		data() { return { version, newVersion: null, updateSupported: isUpdateSupported() } },
		computed: {
			// 头像使用品牌图标
			appIconImg() {
				const ic = APP_ICONS.find(x => x.id === this.iconId) || APP_ICONS[0]
				return ic.img
			},
			iconId() { return getCurrentIconId() },
			layoutName() {
				const map = { card: '分区卡片', grid: '宫格', custom: '自定义' }
				return map[this.homeLayout] || '分区卡片'
			}
		},
		onShow() {
			// 有新版本时在「版本更新」右侧标出（失败静默）
			if (this.updateSupported && !this.newVersion) {
				checkNewVersion().then((v) => { this.newVersion = v }).catch(() => {})
			}
		},
		methods: {
			goToPage(path) { openPage(path) },
			/** 打开版本更新页 */
			goUpdate() {
				uni.navigateTo({ url: '/pages/update/update' })
			},
			/** 打开合作伙伴页面 */
			openPartners() {
				openPage('partners')
			},

			showAbout() {
				this.dialog({
					title: $t('about.title'),
					content: $t('about.content', { version }),
					showCancel: false,
					confirmText: $t('common.ok')
				})
			}
		}
	}
</script>

<style lang="scss">
	.page {
		background: var(--bg); min-height: 100vh; padding: 0 0 24px; }

	/* Profile card */
	.profile-card {
		display: flex; align-items: center; gap: 16px;
		padding: 32px 20px 28px;
		background: var(--card);
		margin-bottom: 2px;
	}
	.avatar {
		width: 56px; height: 56px; border-radius: 14px;
		background: #007aff;
		display: flex; align-items: center; justify-content: center;
		box-shadow: 0 4px 12px rgba(0,122,255,0.3);
	}
	.avatar-img { width: 56px; height: 56px; border-radius: 14px; }
	.profile-info { display: flex; flex-direction: column; gap: 2px; }
	.profile-name { font-size: 20px; font-weight: 700; color: var(--label); }
	.profile-en { font-size: 13px; color: var(--secondary); font-weight: 500; }
	.profile-version { font-size: 14px; color: var(--secondary); }
.new-ver { color: var(--theme-text); font-weight: 600; }

	/* Grouped table */
	.group {
		background: var(--card);
		border-radius: 14px;
		margin: 0 16px 20px;
		overflow: hidden;
		box-shadow: 0 1px 3px rgba(0,0,0,0.04);
	}
	.row {
		display: flex; align-items: center; justify-content: space-between;
		padding: 14px 16px;
		border-bottom: 0.5px solid var(--separator);
		cursor: pointer;
	}
	.row:last-child { border-bottom: none; }
	.row-left { display: flex; align-items: center; gap: 12px; }
	.row-icon { font-size: 18px; width: 24px; text-align: center; }
	.row-label { font-size: 17px; color: var(--label); }
	.row-value { font-size: 15px; color: var(--secondary); }
	.row-arrow { font-size: 20px; color: var(--secondary); font-weight: 300; line-height: 1; }

	/* ===== 合作伙伴 ===== */
	.partner-row {
		align-items: center;
	}
	.partner-preview {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.partner-mini {
		width: 22px;
		height: 22px;
		border-radius: 6px;
		background: var(--fill);
		flex-shrink: 0;
	}
	/* =========================================================
	 * 桌面端（宽屏）布局
	 * 个人页拆成「左侧资料卡 + 右侧设置分组」两栏，避免宽屏下一条细长的列表。
	 * ========================================================= */
	@media (min-width: 900px) {
		.page {
			min-height: 0;
			padding: 0;
			display: grid;
			grid-template-columns: 320px minmax(0, 1fr);
			grid-template-rows: auto auto 1fr;
			column-gap: 24px;
			align-items: start;
		}
		/* 资料卡：独占左栏，跨越全部行 */
		.profile-card {
			grid-column: 1;
			grid-row: 1 / span 3;
			flex-direction: column;
			align-items: flex-start;
			gap: 14px;
			padding: 28px 24px;
			border-radius: 16px;
			box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
		}
		.avatar, .avatar-img { width: 72px; height: 72px; border-radius: 18px; }
		.profile-name { font-size: 22px; }

		/* 设置分组：右栏依次排布 */
		.group {
			grid-column: 2;
			margin: 0 0 16px;
			padding: 6px 0;
		}
		.row { padding: 15px 20px; cursor: pointer; }
		.row:hover { background: var(--fill); }
		.row-label { font-size: 15px; }
	}

</style>
