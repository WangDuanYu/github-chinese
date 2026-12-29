import { createApp } from 'vue'
import '../../components/theme.css'
import './options.css'
import { initUiPreferences } from '../../components/ui-preferences'
import { consumeGroupsSortFocus } from '../../core/groups/config'
import App from './App.vue'

// 挂载前按缓存设置语言与外观，避免首屏闪烁
initUiPreferences()

// 排序快捷方式打不开新标签页时的回退：挂载前补上 #groups-sort（标志读到即清除，避免下次误跳）
async function mount(): Promise<void> {
  if (await consumeGroupsSortFocus()) history.replaceState(null, '', '#groups-sort')
  createApp(App).mount('#app')
}

void mount()
