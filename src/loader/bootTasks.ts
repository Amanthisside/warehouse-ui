import { tokenStore } from '../auth/tokenStore'
import { LOGIN_IMAGES } from '../media'
import { loadLoginPage, loadMapPage } from '../pages/lazyPages'

function preloadImage(src: string) {
  return new Promise<void>((resolve) => {
    const image = new Image()
    image.onload = () => resolve()
    image.onerror = () => resolve()
    image.src = src
  })
}

export function createBootTasks(): Promise<unknown>[] {
  const tasks: Promise<unknown>[] = [document.fonts ? document.fonts.ready : Promise.resolve()]

  if (tokenStore.get()) {
    tasks.push(loadMapPage())
  } else {
    tasks.push(loadLoginPage())
    Object.values(LOGIN_IMAGES).forEach((source) => tasks.push(preloadImage(source)))
  }

  return tasks
}
