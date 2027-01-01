// Exact origins for pages where Memory Saver should wait for pending chat requests.
export const cloudChatOrigins = [
  'gemini.google.com', 'chatgpt.com', 'chat.openai.com', 'claude.ai', 'www.perplexity.ai', 'perplexity.ai',
  'copilot.microsoft.com', 'copilot.com', 'grok.com', 'chat.deepseek.com', 'chat.mistral.ai',
  'chat.qwen.ai', 'www.meta.ai', 'poe.com', 'www.kimi.com', 'kimi.ai', 'chat.z.ai', 'chatglm.cn',
  'chat.baidu.com', 'aistudio.google.com', 'huggingface.co', 'lmarena.ai', 'arena.ai',
  'you.com', 'www.blackbox.ai', 'chat.minimax.io', 'agent.minimax.cn', 'www.doubao.com'
].map(host => 'https://' + host)
