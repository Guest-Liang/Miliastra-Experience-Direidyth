const DEFAULT_PLAYBACK = "19910311143.json"

const parsePlaybacks = (rawValue: string | undefined) => {
  const value = (rawValue ?? DEFAULT_PLAYBACK).replace(/，/g, ",")
  const list = value
    .split(",")
    .map((fileName: string) => fileName.trim())
    .filter(Boolean)
  return list.length === 0 ? [DEFAULT_PLAYBACK] : list
}

// 用户脚本设置
const userConfig = {
  playbacks: parsePlaybacks(settings.playbacks),
}

export { userConfig }
