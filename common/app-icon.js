/**
 * 应用图标（H5）
 *
 * App 端曾支持通过原生插件切换桌面图标；H5 部署在浏览器里，
 * 不存在桌面图标，这里只保留「品牌图标列表」供界面展示使用。
 *
 * 若将来重新提供原生端，图标切换能力应作为可选的平台模块单独接入，
 * 不要在这些基础工具里散落平台判断。
 */

/** 品牌图标定义：id 即文件名，img 供界面展示 */
export const APP_ICONS = [
	{ id: 'IconDefault', name: 'NEXT', desc: '默认图标', img: '/static/icon_next.png' },
	{ id: 'IconRkKale', name: '铁路万花筒', desc: '独立图标，无需其它应用', img: '/static/icon_rk_kale.png' },
	{ id: 'IconRkInRg', name: '铁路万花行', desc: '与 RailGo 联动', img: '/static/icon_rk_in_rg.png' }
]

/** 默认图标 id */
export const DEFAULT_ICON_ID = 'IconDefault'

/** 图标变更事件名（保留给界面订阅，H5 下不会触发） */
export const ICON_CHANGED_EVENT = 'app-icon-changed'

/** 当前展示用图标 id */
export function getCurrentIconId() {
	return DEFAULT_ICON_ID
}

/** H5 不支持切换应用图标 */
export function isIconSwitchSupported() {
	return Promise.resolve(false)
}

/**
 * 切换图标
 * @returns {Promise<{ok:boolean, msg?:string}>}
 */
export function setAppIcon(id) {
	return Promise.resolve({ ok: false, msg: '当前版本不支持切换图标' })
}

/** 读取系统实际启用的图标（H5 无此概念，直接返回默认值） */
export function syncCurrentIcon() {
	return Promise.resolve(DEFAULT_ICON_ID)
}

/** 该图标是否额外依赖其它应用（H5 无依赖概念） */
export function iconNeedsRailgo(id) {
	return false
}

/** 是否检测到其它应用（H5 无法检测） */
export function hasRailgo() {
	return Promise.resolve(false)
}
