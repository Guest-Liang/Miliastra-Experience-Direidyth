import { findTextWithinBounds, waitForAction } from "@bettergi/utils"
import { isSoloStageLoaded } from "../config/regions"
import { isInLobby } from "./lobby"
import { openFavorites } from "./room"

export const playSoloStage = async () => {
  await openFavorites()
  click(420, 850)

  for (const [label, x, y, w, h] of [
    ["单人挑战", 1130, 900, 290, 70],
    ["开始挑战", 1520, 985, 330, 70],
  ] as const) {
    const clicked = await waitForAction(() => {
      const button = findTextWithinBounds(label, x, y, w, h, { contains: true })
      if (!button) return false
      log.info("第二关，点击{label}", label)
      button.click()
      return true
    }, undefined, { maxAttempts: 60 })
    if (!clicked) throw new Error(`第二关等待“${label}”超时`)
  }

  if (!(await waitForAction(isSoloStageLoaded, undefined, { maxAttempts: 60 })))
    throw new Error("第二关加载超时，未识别到角色属性")

  const waitUntil = Date.now() + 40_000
  for (let seconds = 40; seconds > 0;) {
    log.info("第二关，距离尝试结算还有 {seconds} 秒", seconds)
    seconds -= seconds > 5 ? 5 : 1
    const delay = waitUntil - seconds * 1000 - Date.now()
    if (delay > 0) await sleep(delay)
    seconds = Math.min(seconds, Math.ceil((waitUntil - Date.now()) / 1000))
  }

  log.info("尝试结算第二关...")
  const findBack = () => findTextWithinBounds("返回大厅", 1220, 990, 310, 60, { contains: true })
  const deadline = Date.now() + 60_000
  let nextPress = Date.now()
  while (Date.now() < deadline) {
    const remaining = nextPress - Date.now()
    if (remaining > 0) await sleep(remaining)
    nextPress = Date.now() + 200

    const back = findBack()
    if (back) {
      log.info("第二关已识别到返回大厅，停止按键并点击按钮...")
      back.click()
      let retried = false
      const returned = await waitForAction(isInLobby, attempt => {
        if (attempt === 1) return // 首次点击后先等一秒
        const button = findBack()
        if (!button) return
        if (!retried) log.info("返回大厅按钮仍在，重新点击...")
        retried = true
        button.click()
      }, { maxAttempts: 60, retryInterval: 1000 })
      if (!returned)
        throw new Error("第二关返回大厅超时")
      log.info("第二关已结束，已返回大厅")
      return
    }

    keyDown("VK_D")
    keyDown("VK_F")
    try {
      await sleep(50)
    } finally {
      keyUp("VK_D")
      keyUp("VK_F")
    }
  }
  throw new Error("第二关结算超时，未找到返回大厅按钮")
}
