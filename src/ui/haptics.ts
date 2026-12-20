import { getProgress } from '../store/progress'

const supportsVibrate = typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'

/* iOS Safari has no Vibration API, but since iOS 18 toggling a native switch
   (<input type="checkbox" switch>) plays a light system haptic. Clicking a hidden
   one gives a tick. It only fires during a user gesture, and has one strength. */
let iosSwitch: HTMLLabelElement | null = null

function tick() {
  if (typeof document === 'undefined') return
  if (!iosSwitch) {
    iosSwitch = document.createElement('label')
    iosSwitch.setAttribute('aria-hidden', 'true')
    iosSwitch.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none'
    const input = document.createElement('input')
    input.type = 'checkbox'
    input.setAttribute('switch', '')
    input.tabIndex = -1
    iosSwitch.appendChild(input)
    document.body.appendChild(iosSwitch)
  }
  iosSwitch.click()
}

function buzz(pattern: number[]) {
  if (!getProgress().settings.haptics) return
  try {
    if (supportsVibrate) navigator.vibrate(pattern)
    else tick()
  } catch {
    /* haptics unavailable */
  }
}

export const haptics = {
  move: () => buzz([10]),
  capture: () => buzz([25]),
  right: () => buzz([15]),
  wrong: () => buzz([30, 60, 30]),
  done: () => buzz([20, 40, 20, 40, 40]),
}
