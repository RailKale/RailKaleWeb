/**
 * 应用内更新
 *
 * 数据源：GET /api/v3/update/getUpdateInfo/list（按版本号新→旧）
 *
 * 各端策略差异很大，这里统一封装：
 *   Android —— 下载 APK 后调系统包管理器安装；新版可装，旧版只能下载
 *   iOS     —— 应用商店分发，只能"跳转链接更新"，永远只能装最新版；
 *              因此旧版/当前版只作为卡片展示，不提供任何按钮
 *   macOS   —— 下载 DMG 后交给系统打开，由用户拖入「应用程序」覆盖安装
 *   Windows —— 下载安装包后运行，由安装程序覆盖安装
 *   H5/PC   —— 普通浏览器访问时，网页刷新即更新，整个功能移除；
 *              但桌面版（Electron 壳）是通过 preload 暴露的 window.native
 *              识别出来的独立客户端，与 App 一样支持应用内更新
 *
 * 「当前端」的安装包可用性以接口返回的 app[platform] 为准，
 * 值为 '--' 或空时视为该端未提供安装包。
 * 接口暂时只登记了 android 的安装包：桌面版优先用自有发布源
 * （window.native.release.base），找不到再回退到接口里能直接打开的同平台链接。
 */

import { getUpdateList } from '@/service/api.js'
import { version as BUNDLED_VERSION } from '@/common/version.js'

/** 接口中表示「未提供」的占位值 */
const NONE = '--'

/** Electron 桌面壳通过 preload 注入的桥接对象（普通浏览器里不存在） */
function native() {
	try {
		if (typeof window !== 'undefined' && window.native && window.native.isElectron) {
			return window.native
		}
	} catch (e) {}
	return null
}

/** 是否运行在桌面客户端（Electron 壳）里 */
export function isDesktop() {
	return !!native()
}

/** 是否桌面端的 macOS / Windows / Linux */
function isDesktopOs(p) {
	return p === 'macos' || p === 'windows' || p === 'linux'
}

/**
 * 当前运行平台的键（与接口 app 对象一致）
 * @returns {'android'|'ios'|'windows'|'macos'|'linux'|''}
 */
export function currentPlatform() {
	// #ifdef APP-PLUS
	try {
		const os = (typeof plus !== 'undefined' && plus.os && plus.os.name) || ''
		if (os === 'Android') return 'android'
		if (os === 'iOS') return 'ios'
		return os.toLowerCase()
	} catch (e) {
		return ''
	}
	// #endif
	const n = native()
	if (n) {
		const p = String(n.platform || '').toLowerCase()
		if (p === 'darwin' || p === 'macos' || p === 'mac') return 'macos'
		if (p === 'win32' || p === 'windows' || p === 'win') return 'windows'
		if (p === 'linux') return 'linux'
		return p
	}
	return ''
}

/** 当前平台是否支持应用内更新（App 端与桌面客户端） */
export function isUpdateSupported() {
	// #ifdef APP-PLUS
	return true
	// #endif
	return !!native()
}

/** 当前是否 iOS（iOS 只能跳转商店，不能下载旧版） */
export function isIOS() {
	return currentPlatform() === 'ios'
}

/** 当前平台的展示名 */
export function platformName(platform) {
	const p = platform || currentPlatform()
	const names = { android: 'Android', ios: 'iOS', windows: 'Windows', macos: 'macOS', linux: 'Linux' }
	return names[p] || p
}

/** 取链接里的扩展名（小写，无则空串） */
export function fileExtOf(url) {
	const m = String(url || '').split('?')[0].match(/\.([a-z0-9]{2,5})$/i)
	return m ? m[1].toLowerCase() : ''
}

/**
 * 桌面版自有发布源
 *
 * window.native.release.base 由 Electron 主进程配置，支持占位符：
 *   {v} 版本名（1.2.1）、{ver} 版本号（1210）、{os} 平台键、{arch} 架构
 * @returns {string}
 */
export function desktopReleaseUrl(info) {
	if (!info) return ''
	const n = native()
	let base = ''
	try {
		if (n && n.release && typeof n.release.base === 'string') base = n.release.base
	} catch (e) {}
	if (!base) return ''
	return String(base)
		.replace(/\{v\}/g, info.verName || '')
		.replace(/\{ver\}/g, String(info.ver || ''))
		.replace(/\{os\}/g, currentPlatform())
		.replace(/\{arch\}/g, String((n && n.arch) || ''))
}

/**
 * 取某版本在某端的安装包地址
 * @param {object} info 版本信息
 * @param {string} [platform] 平台键，默认当前平台
 * @param {string[]} [track] 可选，回传该链接实际属于哪个平台
 * @returns {string} 空串表示该端未提供
 */
export function installUrl(info, platform, track) {
	if (!info || !info.app) return ''
	const p = platform || currentPlatform()
	const own = info.app[p]
	if (own && own !== NONE) {
		// 桌面端里指向 Android 的 APK 无法安装，不算可用
		if (isDesktopOs(p) && fileExtOf(own) === 'apk') {
			// 落到下面走回退
		} else {
			if (track) track.push(p)
			return String(own)
		}
	}
	if (!isDesktop() || !isDesktopOs(p)) return ''
	// 桌面端：优先自有发布源
	const rel = desktopReleaseUrl(info)
	if (rel) {
		if (track) track.push(p)
		return rel
	}
	// 其次：接口里其它桌面平台 / 下载页
	const order = ['windows', 'macos', 'linux', 'android']
	for (const key of order) {
		if (key === p) continue
		const u = info.app[key]
		if (!u || u === NONE) continue
		if (isDesktopOs(p) && key === 'android' && fileExtOf(u) === 'apk') continue
		if (track) track.push(key)
		return String(u)
	}
	return ''
}

/**
 * 版本号 → 更新接口的 ver
 *   '1.2.1' → 1210（主×1000 + 次×100 + 修订×10）
 *   '1210'  → 1210（直接按 ver 写的整数版本）
 */
export function versionCodeOf(name) {
	const s = String(name || '').trim()
	const m = s.match(/^(\d+)\.(\d+)\.(\d+)/)
	if (m) return Number(m[1]) * 1000 + Number(m[2]) * 100 + Number(m[3]) * 10
	const flat = s.match(/^(\d{3,6})$/)
	return flat ? Number(flat[1]) : 0
}

/**
 * 当前应用版本号（整数，与接口 ver 对应）
 * @returns {number}
 */
export function currentVersionCode() {
	// #ifdef APP-PLUS
	try {
		if (typeof plus !== 'undefined' && plus.runtime) {
			const c = parseInt(plus.runtime.versionCode, 10)
			if (!isNaN(c)) return c
		}
	} catch (e) {}
	// #endif
	if (native()) {
		// Electron 主进程启动时把 package.json 的 version 写到 window.__RK_PC__
		try {
			if (typeof window !== 'undefined' && window.__RK_PC__ && window.__RK_PC__.versionCode) {
				return parseInt(window.__RK_PC__.versionCode, 10) || 0
			}
		} catch (e) {}
		return versionCodeOf(BUNDLED_VERSION)
	}
	return 0
}

/** 当前应用版本名（用于展示，如 1.2.0） */
export function currentVersionName() {
	// #ifdef APP-PLUS
	try {
		if (typeof plus !== 'undefined' && plus.runtime) {
			return plus.runtime.version || ''
		}
	} catch (e) {}
	// #endif
	if (native()) {
		try {
			if (typeof window !== 'undefined' && window.__RK_PC__ && window.__RK_PC__.version) {
				return String(window.__RK_PC__.version)
			}
		} catch (e) {}
		return BUNDLED_VERSION
	}
	return ''
}

/**
 * 拉取更新列表并按版本号从新到旧排序（接口本身有序，这里做一次保险）
 * @returns {Promise<Array>}
 */
export async function loadUpdateList() {
	const list = await getUpdateList()
	return (list || [])
		.filter((x) => x && typeof x.ver === 'number')
		.sort((a, b) => b.ver - a.ver)
}

/**
 * 版本关系
 * @param {object} info 某版本信息
 * @param {number} cur 当前版本号
 * @returns {'new'|'now'|'old'}
 */
export function versionState(info, cur) {
	const v = info && typeof info.ver === 'number' ? info.ver : 0
	if (v > cur) return 'new'
	if (v === cur) return 'now'
	return 'old'
}

/**
 * 该版本允许的操作
 *
 * Android：新版可安装、当前版不可下载、旧版只下载不安装
 * iOS    ：只有最新版可跳转，其余仅展示
 * macOS  ：新版下载 DMG 后打开，旧版只能下载
 * Windows：新版下载并运行安装程序，旧版只能下载
 *
 * @returns {'install'|'download'|'store'|'none'}
 */
export function versionAction(info, cur, platform) {
	const p = platform || currentPlatform()
	const st = versionState(info, cur)
	if (p === 'ios') {
		// iOS 由商店分发：只允许最新版跳转
		return st === 'new' && installUrl(info, p) ? 'store' : 'none'
	}
	if (st === 'now') return 'none'
	if (st === 'old') return installUrl(info, p) ? 'download' : 'none'
	// 新版
	return installUrl(info, p) ? 'install' : 'none'
}

/**
 * 检查是否有可更新的新版本
 *
 * 只要接口里存在比当前版本号更大、且本端能安装/跳转的版本即视为有新版本。
 * 返回该版本信息（含 verName，用于提示条展示），无更新返回 null。
 *
 * @returns {Promise<object|null>}
 */
export async function checkNewVersion() {
	if (!isUpdateSupported()) return null
	const list = await loadUpdateList()
	const cur = currentVersionCode()
	let best = null
	for (const it of list) {
		// 需要有本端可用的安装包/商店链接才算可更新
		if (it.ver > cur && installUrl(it)) {
			if (!best || it.ver > best.ver) best = it
		}
	}
	return best
}

// ────────────────────────── 下载与安装 ──────────────────────────

function isRunning() {
	return typeof plus !== 'undefined' && plus.downloader && plus.runtime
}

/** 桌面端下载：走主进程（net 模块 + 进度回调） */
async function desktopDownload(url, hooks) {
	const h = hooks || {}
	const n = native()
	if (!n || !n.update) throw new Error('当前环境不支持下载')
	if (h.onState) h.onState('准备下载…')
	const file = await n.update.download(url, (p) => {
		if (h.onProgress) h.onProgress(Math.min(100, Math.round(p)))
	})
	return file
}

/**
 * 下载并安装安装包
 *
 * Android：下载 APK 后调系统包管理器安装
 * macOS  ：下载 DMG 后交给系统打开（拖入「应用程序」覆盖安装）
 * Windows：下载安装程序后运行
 *
 * @param {string} url
 * @param {object} [hooks]
 *   onProgress(percent)  0~100
 *   onState(text)        状态文字
 * @returns {Promise<void>}
 */
export function downloadAndInstall(url, hooks) {
	const h = hooks || {}
	if (native()) {
		return (async () => {
			const file = await desktopDownload(url, h)
			if (h.onState) h.onState('正在打开安装程序…')
			const ok = await native().update.openInstaller(file)
			if (!ok) throw new Error('安装程序打开失败')
		})()
	}
	return new Promise((resolve, reject) => {
		if (!isRunning()) {
			reject(new Error('当前环境不支持安装'))
			return
		}
		const os = plus.os && plus.os.name
		if (os !== 'Android') {
			reject(new Error('当前平台不支持自动安装，请下载后手动安装'))
			return
		}
		const task = plus.downloader.createDownload(url, { filename: '_downloads/' }, (d, status) => {
			if (status === 200 && d.filename) {
				if (h.onState) h.onState('正在安装…')
				plus.runtime.install(
					d.filename,
					{ force: false },
					() => resolve(),
					(err) => reject(new Error((err && err.message) || '安装失败'))
				)
			} else {
				reject(new Error('下载失败（' + status + '）'))
			}
		})
		task.addEventListener('statechanged', (d) => {
			if (d.state === 3 && d.totalSize > 0 && h.onProgress) {
				h.onProgress(Math.min(100, Math.round((d.downloadedSize / d.totalSize) * 100)))
			}
		})
		task.start()
	})
}

/**
 * 仅下载不安装（旧版用）
 *
 * 下载到系统下载目录，完成后返回文件路径，由调用方提示用户手动安装。
 * 新版存在时系统会拒绝降级安装，因此旧版只能下载。
 *
 * @param {string} url
 * @param {object} [hooks] onProgress / onState
 * @returns {Promise<string>} 本地文件路径
 */
export function downloadOnly(url, hooks) {
	const h = hooks || {}
	if (native()) {
		return (async () => {
			const file = await desktopDownload(url, h)
			if (h.onState) h.onState('已下载完成')
			return file
		})()
	}
	return new Promise((resolve, reject) => {
		if (!isRunning()) {
			reject(new Error('当前环境不支持下载'))
			return
		}
		const task = plus.downloader.createDownload(url, { filename: '_downloads/' }, (d, status) => {
			if (status === 200 && d.filename) {
				if (h.onState) h.onState('已下载完成')
				resolve(d.filename)
			} else {
				reject(new Error('下载失败（' + status + '）'))
			}
		})
		task.addEventListener('statechanged', (d) => {
			if (d.state === 3 && d.totalSize > 0 && h.onProgress) {
				h.onProgress(Math.min(100, Math.round((d.downloadedSize / d.totalSize) * 100)))
			}
		})
		task.start()
	})
}

/**
 * 打开链接（iOS 商店 / 桌面端回退到下载页）
 * @param {string} url
 */
export function openStore(url) {
	if (!url) return
	const n = native()
	if (n && n.shell && n.shell.openExternal) {
		n.shell.openExternal(url)
		return
	}
	try {
		if (typeof plus !== 'undefined' && plus.runtime && plus.runtime.openURL) {
			plus.runtime.openURL(url)
			return
		}
	} catch (e) {}
	try {
		if (typeof window !== 'undefined') window.open(url, '_blank')
	} catch (e) {
		try { uni.setClipboardData({ data: url }) } catch (e2) {}
	}
}
