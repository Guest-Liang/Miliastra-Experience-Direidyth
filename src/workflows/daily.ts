import { getErrorMessage, isHostException, waitForAction } from "@bettergi/utils"
import { userConfig } from "../config/config"
import { findTopRightClose, isOutfitShowcaseOpen } from "../config/regions"
import { isInLobby } from "../modules/lobby"
import { enterRoom, goToRecommendedWonderlands, leaveRoom } from "../modules/room"
import { availablePlaybackFiles, exitStage, playStage } from "../modules/stage"
import { playSoloStage } from "../modules/solo"

export const execDailyTask = async () => {
  // 确保通关回放文件存在
  const files = availablePlaybackFiles()
  const playbacks = userConfig.playbacks
    .map((playbackFile) => `assets/playbacks/${playbackFile}`)
    .filter((playbackPath) => files.includes(playbackPath))
  if (playbacks.length === 0) {
    log.warn("未找到任何通关回放文件，请确保已录制回放并拷贝到 assets/playbacks 目录下")
    return
  }

  // 离开当前所在房间（如果存在）
  await leaveRoom()
  log.info("开始第一关...")
  try {
    await enterRoom()
    await playStage(playbacks)
  } catch (err) {
    if (isHostException(err)) throw err
    await exitStage()
    log.error("第一关执行出错: {error}", getErrorMessage(err))
  }
  log.info("第一关结束，退出房间并打开第二关...")
  await leaveRoom()
  await playSoloStage()

  await goToRecommendedWonderlands()
  log.info("打开绮衣珍赏...")
  keyPress("VK_Q")
  if (!(await waitForAction(isOutfitShowcaseOpen, undefined, { maxAttempts: 15 })))
    throw new Error("等待绮衣珍赏超时")

  click(1600, 400)
  for (let i = 1; i <= 2; i++) {
    await sleep(1000)
    const closed = await waitForAction(() => {
      const button = findTopRightClose()
      if (!button) return false
      button.click()
      return true
    })
    if (!closed) throw new Error(`第 ${i} 次未找到右上角关闭按钮`)
  }
  if (!(await waitForAction(isInLobby, undefined, { maxAttempts: 30 })))
    throw new Error("关闭绮衣珍赏后返回大厅超时")
  log.info("每日双关完成，已返回大厅")
}
