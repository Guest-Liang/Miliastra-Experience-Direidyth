import { execDailyTask } from "./src/workflows/daily"

(async function () {  
  // 返回主界面
  await genshin.returnMainUi()
  await execDailyTask()
})()
