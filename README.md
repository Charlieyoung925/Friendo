# The Seventh Friend — Vercel Demo

1. 解压 ZIP，将 package.json、vercel.json、api、lib、public 等文件夹及文件上传至 GitHub 新仓库根目录。
2. Vercel → Add New → Project → 导入该仓库。Framework Preset 选择 Other，Root Directory 为仓库根目录。Output Directory 为 public（由 vercel.json 配置），无需 build 命令。
3. Environment Variables 添加 OPENAI_API_KEY（真实 API Key）；可选 OPENAI_MODEL（默认 gpt-4.1-mini）。部署或修改变量后重新部署。
4. 打开部署后的 HTTPS 网址，确认右上角 Live AI；点击 Start / Listen，允许麦克风权限。Join in 开始录音，Done speaking 结束录音；可混合中英文，直接切换主题。End & review 生成报告并导出。

注意：本原型使用浏览器通用 TTS，不克隆演员声音；没有跨天记忆。无 API Key 时为脚本预览。API 会产生费用；后端没有用户认证，请在 Vercel 启用部署保护或只用于受控测试，不要公开分享未保护的网址。录音及对话会发送给 OpenAI 处理。单段录音限制 4 MB。未使用真实 API Key 进行云端端到端测试。
