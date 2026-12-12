<template>
	<rk-desktop-shell page="settings" :title="$t('settings.title')">
	<view class="settings" :style="themeStyle">

		<!-- 首页布局 -->
		<view class="group">
			<text class="group-title">{{ $t('settings.homeLayout') }}</text>
			<view class="layout-options">
				<view class="layout-option" :class="{ active: homeLayout === 'card' }" @tap="setLayout('card')">
					<view class="layout-preview card-preview">
						<view class="mini-card" v-for="i in 3" :key="i"></view>
					</view>
					<text class="layout-label">{{ $t('settings.layoutCard') }}</text>
				</view>
				<view class="layout-option" :class="{ active: homeLayout === 'grid' }" @tap="setLayout('grid')">
					<view class="layout-preview grid-preview">
						<view class="mini-icon" v-for="i in 9" :key="i"></view>
					</view>
					<text class="layout-label">{{ $t('settings.layoutGrid') }}</text>
				</view>
				<view class="layout-option" :class="{ active: homeLayout === 'custom' }" @tap="setLayout('custom')">
					<view class="layout-preview custom-preview">
						<view class="mini-bigcard" v-for="i in 2" :key="i"></view>
					</view>
					<text class="layout-label">{{ $t('settings.layoutCustom') }}</text>
				</view>
			</view>
		</view>

		<!-- API 源 -->
		<view class="group">
			<view class="group-head">
				<text class="group-title">{{ $t('settings.apiSource') }}</text>
				<text class="own-badge">
					<i class="fas" :class="apiSource === 'railgo' ? 'fa-handshake' : 'fa-shield-halved'"></i>
					<text>{{ apiSource === 'railgo' ? $t('settings.apiThirdParty') : $t('settings.apiOwn') }}</text>
				</text>
			</view>
			<text class="group-desc">{{ apiSource === 'railgo' ? $t('settings.apiDescRailgo') : $t('settings.apiHintOwn') }}</text>
			<view class="api-options">
				<view class="api-option" :class="{ active: apiSource === 'next' }" @tap="setApiSource('next')">
					<view class="api-top">
						<text class="api-name">{{ $t('common.new') }}</text>
						<text class="api-badge">{{ $t('common.recommended') }}</text>
					</view>
					<text class="api-host">next.laide.net.cn</text>
				</view>
				<view class="api-option" :class="{ active: apiSource === 'railgo' }" @tap="setApiSource('railgo')">
					<view class="api-top">
						<text class="api-name">RailGo</text>
						<text class="api-badge friend">{{ $t('common.partner') }}</text>
					</view>
					<text class="api-host">rg-api.zenglingkun.cn</text>
				</view>
			</view>
			<!-- RailGo 品牌图：仅在选用 RailGo 数据源时显示 -->
			<view class="railgo-brand" v-if="apiSource === 'railgo'">
				<image
					class="railgo-logo"
					src="@/static/railgo/railgo-data-service.png"
					mode="widthFix"
				></image>
				<text class="railgo-note">{{ $t('home.dataByRailGo') }}</text>
			</view>

			<text class="api-hint">{{ $t('settings.apiHintRailgo') }}</text>
		</view>

		<!-- 主题色 -->
		<view class="group">
			<text class="group-title">{{ $t('settings.theme') }}</text>
			<view class="swatches">
				<view class="swatch-wrap" v-for="(c, i) in tonePresets" :key="i">
					<view
						class="swatch"
						:style="{ backgroundColor: c }"
						:class="{ selected: sameColor(c, themeColor) }"
						@tap="setTheme(c)"
					>
						<i v-if="sameColor(c, themeColor)" class="fas fa-check swatch-check"></i>
					</view>
				</view>
			</view>

			<!-- 自定义调色器 -->
			<view class="custom-picker">
				<view class="picker-preview-row">
					<view class="picker-preview" :style="{ backgroundColor: pickerColor }"></view>
					<input class="hex-input" v-model="hexInput" placeholder="#3B7DD8" @confirm="applyHex" @blur="applyHex" />
					<button class="picker-confirm" @tap="confirmCustomColor">{{ $t('settings.apply') }}</button>
				</view>
				<view class="slider-row">
					<text class="slider-label">{{ $t('settings.hue') }}</text>
					<slider :value="hsl.h" :min="0" :max="360" activeColor="#3B7DD8" backgroundColor="#e5e5ea" block-size="20" @change="onHue" @changing="onHue" />
				</view>
				<view class="slider-row">
					<text class="slider-label">{{ $t('settings.saturation') }}</text>
					<slider :value="hsl.s" :min="0" :max="100" activeColor="#3B7DD8" backgroundColor="#e5e5ea" block-size="20" @change="onSat" @changing="onSat" />
				</view>
				<view class="slider-row">
					<text class="slider-label">{{ $t('settings.brightness') }}</text>
					<slider :value="hsl.l" :min="0" :max="100" activeColor="#3B7DD8" backgroundColor="#e5e5ea" block-size="20" @change="onLight" @changing="onLight" />
				</view>
			</view>
		</view>

		<!-- 语言 -->
		<view class="group">
			<text class="group-title">{{ $t('settings.language') }}</text>
			<view class="lang-options">
				<view
					class="lang-option"
					:class="{ active: localeChoice === '' }"
					@tap="pickLocale('')"
				>
					<text class="lang-name">{{ $t('settings.languageSystem') }}</text>
					<text class="lang-sub">{{ systemLanguageName }}</text>
				</view>
				<view
					class="lang-option"
					:class="{ active: localeChoice === 'zh' }"
					@tap="pickLocale('zh')"
				>
					<text class="lang-name">{{ $t('settings.languageZh') }}</text>
				</view>
				<view
					class="lang-option"
					:class="{ active: localeChoice === 'en' }"
					@tap="pickLocale('en')"
				>
					<text class="lang-name">{{ $t('settings.languageEn') }}</text>
				</view>
			</view>
		</view>

		<!-- 界面字体 -->
		<view class="group">
			<text class="group-title">{{ $t('settings.uiFont') }}</text>
			<view class="font-options">
				<view
					v-for="(f, k) in uiFontOptions"
					:key="k"
					class="font-option"
					:class="{ active: uiFont === k }"
					@tap="setUiFont(k)"
				>
					<!-- 原神字体：用预生成图片，避免这行预览受全局字体影响 -->
					<image
						v-if="f.preview"
						class="font-sample-img"
						:src="f.preview"
						mode="heightFix"
					></image>
					<!-- 系统字体：固定字体栈，同样不跟随 --font -->
					<text v-else class="font-sample" :style="{ fontFamily: f.sampleFamily }">Aa 铁路万花筒</text>
					<text class="font-name">{{ f.labelKey ? $t(f.labelKey) : f.label }}</text>
				</view>
			</view>
			<text class="font-hint">{{ uiFontHint }}</text>
		</view>

		<!-- 接口密钥 -->
		<view class="group">
			<text class="group-title">{{ $t('settings.apiKeys') }}</text>
			<view class="key-row" v-for="kd in keyDefs" :key="kd.id" @tap="editKey(kd)">
				<view class="key-info">
					<text class="key-label">{{ kd.labelKey ? $t(kd.labelKey) : kd.label }}</text>
					<text class="key-desc">{{ kd.descKey ? $t(kd.descKey) : kd.desc }}</text>
				</view>
				<view class="key-right">
					<text class="key-state" :class="{ custom: keyIsCustom(kd.id) }">{{ keyStateText(kd.id) }}</text>
					<text class="row-arrow">›</text>
				</view>
			</view>
		</view>

		<!-- 自定义卡片 -->
		<view class="group" v-if="homeLayout === 'custom'">
			<view class="card-manage-header">
				<text class="group-title">{{ $t('settings.myCards') }}</text>
				<text class="manage-btn" @tap="goEditor">{{ $t('common.manage') }}</text>
			</view>
			<view class="custom-card-list">
				<view class="custom-card-item" v-for="card in customCards" :key="card.id">
					<view class="cc-icon" :style="{ backgroundColor: card.color }">
						<i class="fas fa-th-large"></i>
					</view>
					<text class="cc-name">{{ card.title || $t('settings.unnamedCard') }}</text>
					<text class="cc-count">{{ card.features.length }} 个功能</text>
				</view>
				<view class="custom-card-item empty" v-if="!customCards.length" @tap="goEditor">
					<i class="fas fa-plus"></i>
					<text class="cc-name">{{ $t('settings.addCard') }}</text>
				</view>
			</view>
		</view>

		<!-- RailLog 账户 -->
		<view class="group">
			<text class="group-title">{{ $t('raillog.title') }}</text>
			<view class="key-row" @tap="goRailLog">
				<view class="key-info">
					<text class="key-label">{{ $t('raillog.bindAccount') }}</text>
					<text class="key-desc">{{ railBinding ? railBinding.displayName + ' · ' + $t('settings.railLogBound') : $t('settings.railLogDesc') }}</text>
				</view>
				<view class="key-right">
					<text class="key-state" :class="{ custom: !!railBinding }">{{ railBinding ? $t('settings.railLogBound') : $t('settings.railLogUnbound') }}</text>
					<text class="row-arrow">›</text>
				</view>
			</view>
			<text class="advice-tip">{{ $t('settings.railLogWarn') }}</text>
		</view>

		<!-- 版本：App 端与桌面客户端显示（网页刷新即更新，H5 不显示） -->
		<view class="group" v-if="updateSupported">
			<text class="group-title">{{ $t('settings.version') }}</text>
			<view class="key-row" @tap="goUpdate">
				<view class="key-info">
					<text class="key-label">{{ $t('settings.versionCurrent', { ver: versionName }) }}</text>
					<text class="key-desc">{{ versionHint }}</text>
				</view>
				<view class="key-right">
					<text class="key-state" :class="{ custom: !!newVersion }">{{ newVersion ? newVersion.verName : $t('settings.versionLatest') }}</text>
					<text class="row-arrow">›</text>
				</view>
			</view>
		</view>

		<view class="footer">{{ $t('app.name') }}</view>
		<app-toast ref="toast" />
		<app-modal ref="modal" />
		<app-action-sheet ref="sheet" />
	</view>
	</rk-desktop-shell>
</template>

<script>
	import { t as $t } from '@/common/i18n.js'

	import { hslToHex, hexToHsl, tint, shade, normalizeHex } from '@/common/color.js'
	import { UI_FONTS, applyUiFont } from '@/common/settings.js'
	import { loadBinding as loadRailBinding } from '@/common/raillog.js'
	import { setLocale, getLocale, hasManualLocale, systemLocale } from '@/common/i18n.js'
	import { KEY_DEFS } from '@/common/keys.js'
	import {
		isUpdateSupported, currentVersionCode, currentVersionName, checkNewVersion
	} from '@/common/update.js'

	export default {
		data() {
			return {
				pickerColor: '#3B7DD8',
				hsl: { h: 210, s: 100, l: 50 },
				hexInput: '#3B7DD8',
				keyDefs: KEY_DEFS,
				railBinding: null,
				localeChoice: '',   // '' = 跟随系统
				localeTick: 0,      // 变更后触发重渲染
				newVersion: null    // 可更新的新版本（没有则为 null）
			}
		},
		computed: {
			updateSupported() {
				return isUpdateSupported()
			},
			versionName() {
				return currentVersionName() || '—'
			},
			versionHint() {
				if (this.newVersion) return $t('update.barSub', { cur: this.versionName })
				return $t('update.tapToCheck')
			},
			// 当前界面字体键
			uiFont() {
				const f = this.$store && this.$store.state.settings && this.$store.state.settings.uiFont
				return UI_FONTS[f] ? f : 'default'
			},
			/**
			 * 字体选项
			 *
			 * 预览文字必须「稳定」地展示各自字体：不能继承全局 --font，
			 * 否则切换后两个卡片的示例都变了，失去对比意义。
			 *  - 原神字体：用预生成图片（只含这 7 个字，体积小、必定正确）
			 *  - 系统字体：写死系统字体栈，不随主题变量变化
			 */
			uiFontOptions() {
				const out = {}
				Object.keys(UI_FONTS).forEach((k) => {
					const f = UI_FONTS[k]
					out[k] = {
						...f,
						preview: f.preview,
						sampleFamily: k === 'default'
							? '-apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", "Helvetica Neue", Arial, sans-serif'
							: `"${f.family}", -apple-system, "PingFang SC", sans-serif`
					}
				})
				return out
			},
			uiFontHint() {
				return $t('msg.uiFontHint')
			},
			// 推荐配色：以当前主题色为基准的同色系深浅（保证不引入新色相）
			tonePresets() {
				const base = normalizeHex(this.themeColor)
				return [
					shade(base, 0.45), shade(base, 0.25), base,
					tint(base, 0.25), tint(base, 0.45), tint(base, 0.62)
				]
			},
			/** 系统语言的中文名，用于「跟随系统」下方的说明 */
			systemLanguageName() {
				// 依赖 localeTick 以便切换后刷新
				void this.localeTick
				return systemLocale() === 'zh' ? $t('settings.languageZh') : 'English'
			},
			homeLayout() { return this.$store.state.settings.homeLayout },
			themeColor() { return this.$store.state.settings.themeColor },
			apiSource() { return this.$store.state.settings.apiSource || 'next' },
			customCards() { return this.$store.state.settings.customCards },
			settingsKeys() { return this.$store.state.settings.keys || {} }
		},
		watch: {
			themeColor(v) {
				if (!v) return
				this.pickerColor = v
				this.hsl = hexToHsl(v)
				this.hexInput = v
			}
		},
		onLoad() {
			this.localeChoice = hasManualLocale() ? getLocale() : ''
			this.railBinding = loadRailBinding()
			// 版本检查：静默进行，失败不打扰
			if (isUpdateSupported()) {
				checkNewVersion().then((v) => { this.newVersion = v }).catch(() => {})
			}
			const tc = this.themeColor
			this.pickerColor = tc
			this.hsl = hexToHsl(tc)
			this.hexInput = tc
		},
		methods: {
			/**
			 * 切换语言
			 * @param {''|'zh'|'en'} v 空表示跟随系统
			 */
			pickLocale(v) {
				this.localeChoice = v
				setLocale(v)
				this.localeTick++
				// 让依赖 $t 的界面整体重渲染
				this.$forceUpdate()
				const name = v === 'zh' ? $t('settings.languageZh') : (v === 'en' ? 'English' : $t('settings.languageSystem'))
				this.toast('语言：' + name, 'none', 1200)
			},

			/** 打开 RailLog 绑定页 */
			goRailLog() {
				uni.navigateTo({ url: '/pages/raillog/raillog' })
			},

			/** 打开版本更新页 */
			goUpdate() {
				if (!this.updateSupported) {
					this.toast($t('msg.h5NoUpdate'))
					return
				}
				uni.navigateTo({ url: '/pages/update/update' })
			},

			sameColor(a, b) {
				return normalizeHex(a) === normalizeHex(b)
			},
			setLayout(layout) {
				this.$store.commit('setSettings', { homeLayout: layout })
			},
			setApiSource(src) {
				if (src === this.apiSource) return
				if (src === 'railgo') {
					this.dialog({
						title: 'RailGo API',
						content: $t('msg.railgoPartial'),
						confirmText: '确定',
						cancelText: '取消'
					}).then(res => {
						if (res.confirm) {
							this.$store.commit('setSettings', { apiSource: 'railgo' })
							this.toast($t('msg.switchedRailgo'))
						}
					})
					return
				}
				this.$store.commit('setSettings', { apiSource: src })
				this.toast(src === 'next' ? $t('msg.switchedNewApi') : $t('msg.switchedOldApi'))
			},
			/**
			 * 切换界面字体
			 *
			 * 先实际加载并应用，成功后才写入设置 —— 避免字体文件缺失时
			 * 留下一个无效设置，导致下次进页面字体也坏掉。
			 */
			async setUiFont(key) {
				if (!UI_FONTS[key]) return
				if (key === this.uiFont) return
				const ok = await applyUiFont(key)
				if (key !== 'default' && !ok) {
					this.toast($t('msg.fontLoadFailed'))
					return
				}
				this.$store.commit('setSettings', { uiFont: key })
				this.toast(key === 'default' ? $t('msg.fontRestored') : $t('msg.switchedTo', { name: UI_FONTS[key].label }))
			},

			setTheme(color) {
				this.$store.commit('setSettings', { themeColor: color })
				this.pickerColor = color
				this.hsl = hexToHsl(color)
				this.hexInput = color
				this.toast($t('msg.themeUpdated'))
			},
			onHue(e) { this.hsl.h = Number(e.detail.value); this.syncPicker() },
			onSat(e) { this.hsl.s = Number(e.detail.value); this.syncPicker() },
			onLight(e) { this.hsl.l = Number(e.detail.value); this.syncPicker() },
			syncPicker() {
				this.pickerColor = hslToHex(this.hsl.h, this.hsl.s, this.hsl.l)
				this.hexInput = this.pickerColor
			},
			applyHex() {
				const c = this.normalizeHex(this.hexInput)
				if (c) {
					this.pickerColor = c
					this.hsl = hexToHsl(c)
					this.hexInput = c
				}
			},
			confirmCustomColor() {
				this.applyHex()
				this.$store.commit('setSettings', { themeColor: this.pickerColor })
				this.toast($t('msg.themeUpdated'))
			},
			normalizeHex(v) {
				return normalizeHex(v)
			},
			goEditor() {
				uni.navigateTo({ url: '/pages/custom-editor/custom-editor' })
			},
			keyStateText(id) {
				const v = this.settingsKeys[id]
				if (v && v !== 'default' && v !== '') return '自定义'
				return $t('settings.officialDefault')
			},
			keyIsCustom(id) {
				const v = this.settingsKeys[id]
				return !!(v && v !== 'default' && v !== '')
			},
			async editKey(kd) {
				const self = this
				const isCustom = self.keyIsCustom(kd.id)
				const idx = await self.sheet({
					title: kd.label,
					itemList: isCustom
						? [$t('settings.useOfficialDefault'), $t('settings.customKey')]
						: [$t('settings.officialDefault'), $t('settings.customKey')]
				})
				if (idx < 0) return
				if (idx === 0) {
					const keys = { ...self.settingsKeys, [kd.id]: 'default' }
					self.$store.commit('setSettings', { keys })
					self.toast($t('msg.setAsOfficial', { name: kd.label }))
					return
				}
				const m = await self.dialog({
					title: $t('msg.fillKeyFor', { name: kd.label }),
					editable: true,
					placeholderText: $t('settings.pasteApiKey'),
					content: isCustom ? (self.settingsKeys[kd.id] || '') : ''
				})
				if (m.confirm && m.content && m.content.trim()) {
					const keys = { ...self.settingsKeys, [kd.id]: m.content.trim() }
					self.$store.commit('setSettings', { keys })
					self.toast($t('msg.keyUpdated'))
				}
			}
		}
	}
</script>

<style lang="scss">
	.settings { min-height: 100vh; background: var(--bg); padding: 16px 16px 40px; }

	.group {
		background: var(--card);
		border-radius: 14px;
		padding: 16px;
		margin-bottom: 16px;
	}
	.group-title {
		font-size: 13px;
		font-weight: 600;
		color: var(--secondary);
		text-transform: uppercase;
		letter-spacing: 0.5px;
		display: block;
		margin-bottom: 14px;
	}

	/* ===== API 源 ===== */
	.group-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
	.group-head .group-title { margin-bottom: 0; }
	/* 数据源性质标注（自有 / 第三方） */
	.own-badge {
		display: inline-flex; align-items: center; gap: 5px;
		background: var(--theme-fill);
		color: var(--theme-text);
		font-size: 11px; font-weight: 600;
		border-radius: 20px;
		padding: 3px 10px;
		margin-bottom: 8px;
		i { font-size: 11px; color: var(--theme-text); }
	}
	.group-desc {
		display: block;
		font-size: 12px;
		color: var(--secondary);
		line-height: 1.5;
		margin: 0 0 14px;
	}
	.api-options { display: flex; gap: 8px; }

	/* RailGo 品牌图（横版，选中该数据源时展示） */
	.railgo-brand {
		margin-top: 12px;
		padding: 14px;
		background: var(--card2);
		border-radius: 12px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 8px;
	}
	.railgo-logo {
		width: 100%;
		max-width: 260px;
		border-radius: 8px;
		display: block;
	}
	.railgo-note { font-size: 11px; color: var(--secondary); }
	.api-option {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding: 12px 10px;
		border-radius: 12px;
		background: var(--card2);
		border: 2px solid transparent;
		transition: border-color 0.2s;
		&.active { border-color: var(--blue); }
	}
	.api-top { display: flex; align-items: center; gap: 4px; }
	.api-name { font-size: 15px; font-weight: 700; color: var(--label); }
	.api-badge {
		font-size: 10px;
		font-weight: 600;
		color: #fff;
		background: #34c759;
		border-radius: 6px;
		padding: 1px 5px;
		&.friend { background: #af52de; }
	}
	.api-host { font-size: 10px; color: var(--secondary); word-break: break-all; }
	.api-hint { display: block; font-size: 11px; color: var(--secondary); margin-top: 10px; line-height: 1.5; }

	/* ===== Layout ===== */
	.layout-options { display: flex; gap: 10px; }
	.layout-option {
		flex: 1;
		border: 2px solid transparent;
		border-radius: 12px;
		padding: 6px;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		transition: border-color 0.2s;
		&.active { border-color: var(--blue); }
	}
	.layout-preview {
		width: 100%;
		height: 68px;
		border-radius: 8px;
		background: var(--card2);
		padding: 6px;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
		gap: 5px;
		overflow: hidden;
	}
	.mini-card { height: 14px; border-radius: 3px; background: var(--card); border: 1px solid var(--separator); }
	.grid-preview { flex-direction: row; flex-wrap: wrap; gap: 4px; }
	.mini-icon { width: 22%; height: 18px; border-radius: 3px; background: var(--card); border: 1px solid var(--separator); }
	.mini-bigcard { height: 26px; border-radius: 4px; background: var(--card); border: 1px solid var(--separator); }
	.layout-label { font-size: 13px; color: var(--label); font-weight: 500; }

	/* ===== Swatches ===== */
	/* 界面字体选项：两列卡片，左侧大号示例字，右侧字体名 */
	.font-options { display: flex; gap: 12px; margin-bottom: 12px; }
	.font-option {
		flex: 1;
		min-width: 0;
		padding: 14px 12px;
		border-radius: 12px;
		background: var(--fill);
		border: 2px solid transparent;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		transition: border-color 0.15s, background 0.15s;
	}
	.font-option.active {
		background: var(--theme-soft);
		border-color: var(--theme);
	}
	.font-sample-img {
		height: 22px;
		width: auto;
		/* 图片自带透明底，居中显示 */
		display: block;
	}
	.font-sample {
		font-size: 20px;
		color: var(--label);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		max-width: 100%;
	}
	.font-name {
		font-size: 13px;
		color: var(--secondary);
	}
	.font-option.active .font-name { color: var(--theme-text); }
	.font-hint {
		display: block;
		font-size: 12px;
		color: var(--secondary);
		line-height: 1.5;
	}

	.swatches { display: flex; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; }
	.swatch-wrap { width: calc(20% - 10px); display: flex; justify-content: center; }
	.swatch {
		width: 38px; height: 38px;
		border-radius: 50%;
		display: flex; align-items: center; justify-content: center;
		border: 2px solid rgba(0,0,0,0.06);
		box-shadow: 0 2px 6px rgba(0,0,0,0.1);
		&.selected { border: 3px solid #fff; outline: 2px solid var(--blue); }
	}
	.swatch-check { color: #fff; font-size: 14px; text-shadow: 0 1px 2px rgba(0,0,0,0.3); }

	/* ===== Custom Picker ===== */
	.custom-picker {
		background: var(--card2);
		border-radius: 12px;
		padding: 14px;
	}
	.picker-preview-row { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
	.picker-preview {
		width: 44px; height: 44px;
		border-radius: 10px;
		border: 2px solid var(--card);
		box-shadow: 0 2px 6px rgba(0,0,0,0.15);
		flex-shrink: 0;
	}
	.hex-input {
		flex: 1;
		font-size: 16px;
		color: var(--label);
		background: var(--card);
		border-radius: 8px;
		padding: 0 12px;
		border: 1px solid var(--separator);
		/* uni-app 的 input 需显式高度 */
		height: 44px;
		line-height: 44px;
		box-sizing: border-box;
	}
	.picker-confirm {
		flex-shrink: 0;
		background: var(--blue);
		color: #fff;
		font-size: 14px;
		font-weight: 600;
		border-radius: 8px;
		padding: 0 16px;
		height: 38px;
		line-height: 38px;
		border: none;
		margin: 0;
	}
	.slider-row { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
	.slider-label { font-size: 12px; color: var(--secondary); width: 30px; flex-shrink: 0; }
	.slider-row slider { flex: 1; }

	/* ===== Keys ===== */
	.key-row {
		display: flex; align-items: center; justify-content: space-between;
		padding: 12px 0;
		border-bottom: 0.5px solid var(--separator);
		&:last-child { border-bottom: none; }
	}
	.key-info { display: flex; flex-direction: column; gap: 2px; }
	.key-label { font-size: 15px; color: var(--label); font-weight: 600; }
	.key-desc { font-size: 12px; color: var(--secondary); }
	.key-right { display: flex; align-items: center; gap: 8px; }
	.key-state {
		font-size: 13px; color: var(--secondary);
		&.custom { color: var(--blue); font-weight: 600; }
	}
	.row-arrow { font-size: 20px; color: var(--secondary); font-weight: 300; line-height: 1; }

	/* ===== Custom Cards ===== */
	.card-manage-header { display: flex; justify-content: space-between; align-items: center; }
	.manage-btn { font-size: 15px; color: var(--blue); font-weight: 500; }
	.custom-card-list { display: flex; flex-direction: column; gap: 8px; }
	.custom-card-item {
		display: flex; align-items: center; gap: 12px;
		padding: 10px 12px;
		background: var(--card2);
		border-radius: 10px;
		&.empty { justify-content: center; color: var(--blue); }
	}
	.cc-icon {
		width: 32px; height: 32px; border-radius: 8px;
		display: flex; align-items: center; justify-content: center;
		i { color: #fff; font-size: 14px; }
	}
	.cc-name { font-size: 15px; color: var(--label); font-weight: 500; flex: 1; }
	.cc-count { font-size: 13px; color: var(--secondary); }


	/* ===== 语言选项 ===== */
	.lang-options {
		display: flex;
		gap: 10px;
		flex-wrap: wrap;
	}
	.lang-option {
		flex: 1;
		min-width: 96px;
		padding: 12px 10px;
		border-radius: 11px;
		background: var(--fill);
		border: 1.5px solid transparent;
		text-align: center;
	}
	.lang-option.active {
		background: var(--theme-soft);
		border-color: var(--theme);
	}
	.lang-name {
		display: block;
		font-size: 14px;
		font-weight: 600;
		color: var(--label);
	}
	.lang-option.active .lang-name { color: var(--theme-text); }
	.lang-sub {
		display: block;
		margin-top: 3px;
		font-size: 11px;
		color: var(--secondary);
	}
	/* =========================================================
	 * 桌面端（宽屏）布局
	 * 设置项按「两列分组」排布：每组是一张卡，宽屏下并排两列，
	 * 单组内容过长时（如配色器）单独占满一行。
	 * ========================================================= */
	@media (min-width: 900px) {
		.settings {
			padding: 0;
			min-height: 0;
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 20px;
			align-items: start;
		}
		.group {
			margin-bottom: 0;
			padding: 20px;
			box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
			transition: box-shadow 0.2s ease;
		}
		.group:hover { box-shadow: 0 4px 18px rgba(0, 0, 0, 0.07); }
		.group-title { font-size: 14px; }

		/* 首页布局三项横排，预览卡片等比放大 */
		.layout-options { gap: 14px; }
		.layout-preview { height: 76px; }

		/* 主题色：色板一行排开 */
		.swatches { gap: 10px; }
		.swatch-wrap { width: auto; }
		.swatch { width: 34px; height: 34px; cursor: pointer; }
		.swatch:hover { transform: scale(1.06); }

		/* 语言：三等分 */
		.lang-option { min-width: 0; cursor: pointer; }
		.lang-option:hover { border-color: var(--theme-border); }

		/* 字体选项横排 */
		.font-options { gap: 12px; }

		/* 页脚单独占满一行 */
		.footer { grid-column: 1 / -1; padding: 24px 0 8px; }
	}

</style>
