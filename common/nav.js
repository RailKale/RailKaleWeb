/**
 * 桌面端（H5）导航工具
 *
 * pages.json 里「首页 / 路网地图 / 我的」是原生 tabBar 页，其余是普通页面。
 * 宽屏桌面布局用自绘侧栏代替了底部 tabBar，但 uni 的页面栈规则不变：
 *   · 切到 tab 页必须 switchTab
 *   · 从 tab 页进入普通页用 navigateTo
 * 这里统一收口，页面与组件都调用这里，避免各处重复判断。
 */

/** 原生 tabBar 页面（与 pages.json 的 tabBar.list 保持一致） */
export const TAB_PAGES = ['home', 'rail-network-map', 'mine']

/**
 * 页面名是否属于 tabBar 页
 * @param {string} name 路由目录名，如 'home'
 * @returns {boolean}
 */
export function isTabPage(name) {
	return TAB_PAGES.indexOf(name) >= 0
}

/**
 * 打开某个页面
 * @param {string} name 路由目录名，如 'train-query'
 * @param {string} [query] 可选查询串（不含 ?）
 */
export function openPage(name, query) {
	if (!name) return
	const q = query ? '?' + query : ''
	const url = `/pages/${name}/${name}${q}`
	if (isTabPage(name)) {
		uni.switchTab({
			url: `/pages/${name}/${name}`,
			fail: () => uni.reLaunch({ url })
		})
	} else {
		uni.navigateTo({ url })
	}
}

/**
 * 打开车次详情
 * @param {string} trainNo 车次号
 * @param {string} [date] 可选乘车日期
 */
export function openTrain(trainNo, date) {
	if (!trainNo) return
	const parts = ['train=' + encodeURIComponent(trainNo)]
	if (date) parts.push('date=' + encodeURIComponent(date))
	openPage('train-detail', parts.join('&'))
}

/**
 * 打开车站详情
 * @param {string} name 车站名
 * @param {string} [extra] 额外查询串，如 'kind=freight'
 */
export function openStation(name, extra) {
	if (!name) return
	const parts = ['name=' + encodeURIComponent(name)]
	if (extra) parts.push(extra)
	openPage('station-query', parts.join('&'))
}

/** 回到上一页；没有上一页时回首页 */
export function goBack() {
	const stack = typeof getCurrentPages === 'function' ? getCurrentPages() : []
	if (stack.length > 1) {
		uni.navigateBack()
	} else {
		uni.switchTab({ url: '/pages/home/home', fail: () => uni.reLaunch({ url: '/pages/home/home' }) })
	}
}
