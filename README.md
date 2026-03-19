# DeepSeek-R1-Distill-Qwen-1.5B 本地部署与 Web 交互界面

本项目提供了一个基于 FastAPI 构建的轻量级流式推理后端，并配备了一个现代化、美观且响应式的 Web 前端聊天界面，用于在本地部署、运行和体验 **DeepSeek-R1-Distill-Qwen-1.5B** 模型。

通过流式输出（Streaming），项目能提供类似于 ChatGPT 的极致打字机交互体验，且所有的模型推理完全在本地设备离线运行，能够充分保障隐私和数据安全。

## ✨ 主要特性

- ⚡️ **流式响应**: 后端基于 `TextIteratorStreamer` 实现了高频实时的文字片段流式输出。
- 🎨 **精美前端**: 提供一个具有玻璃拟态、动态背景的现代化聊天 UI（由纯 HTML/CSS/JS 实现，轻量级，无繁重前端框架）。
- 🔌 **标准 API**: 基于 FastAPI 实现高效的异步推理与 API 接口。具备完整的跨域可用支持 (CORS)。
- 🔒 **本地计算**: 完全脱机本地化执行大模型，保护敏感数据的绝对隐私。
- 📦 **Markdown 支持**: 前端无缝集成 `marked.js`，实时高性能渲染 AI 返回的 Markdown 及代码高亮内容。

## 📂 项目结构

```text
├── api.py               # FastAPI 后端核心主程序 (提供流式接口)
├── main_stream.py       # 本地控制台流式输出测试脚本
├── test_api.py          # API 接口流式响应测试脚本
├── main.py              # 基础非流式推理测试脚本
├── model/               # 模型存放目录，需将下载的模型权重与分词器置于此
├── frontend/            # 界面展示代码目录
│   ├── index.html       # 聊天界面入口文件
│   ├── styles.css       # 页面样式 (现代化/拟态化视觉风格)
│   └── app.js           # 页面交互流式渲染与 DOM 处理逻辑
├── pyproject.toml       # 项目配置与依赖说明
├── uv.lock              # UV 环境锁文件
└── MODEL_CARD.md        # DeepSeek-R1 的官方模型卡说明 (原 README)
```

## 🚀 快速开始

### 1. 环境准备

确保您的系统中已安装了 [Python](https://www.python.org/) (推荐 3.10+ 版)。
本项目使用了 [uv](https://github.com/astral-sh/uv) 作为极速包管理工具。

安装 `uv`（如果尚未安装）：

```bash
pip install uv
```

在项目根目录下，使用 `uv` 同步并安装环境依赖：

```bash
uv sync
```

### 2. 构建模型文件库

1. 从 Hugging Face 或 ModelScope 下载 **DeepSeek-R1-Distill-Qwen-1.5B** 的权重文件。
2. 将下载到的所有模型文件放置在项目根目录下的 `model/` 文件夹内。

> 注意：`model/` 文件夹内应当直接包含 `config.json`, `generation_config.json`, `.safetensors` 或 `.bin` 模型碎片以及 `tokenizer.json` 等配置文件。

### 3. 启动后端 API 服务

依赖安装完成后，在终端通过设定端口（例如 3000）启动后端服务：

```bash
uv run uvicorn api:app --host 0.0.0.0 --port 3000 --reload
```

*当您在控制台中观察到 `模型加载完成！` 的日志输出时，即代表后端服务已准备就绪。*

### 4. 访问前端交互界面

前端纯粹由静态文件构成，您可以借由任何一种本地静态文件服务方法进行预览访问：

**方式一: 使用 VS Code 的 Live Server 插件（推荐）**
在编辑器中直接右键点击 `frontend/index.html` 文件，选择 "Open with Live Server" 即可在内置浏览器里体验。

**方式二: 使用 Python 自带的简易 HTTP 服务器**
新开一个终端窗口，进入 `frontend` 目录下运行服务：
```bash
cd frontend
python3 -m http.server 8080
```
启动之后，通过浏览器访问：[http://127.0.0.1:8080](http://127.0.0.1:8080)

---

## 💻 API 参考

### `POST /chat/stream`

接口接收包含了历史问答记录的消息体对象，并在流控中以流式分块 (`Transfer-Encoding: chunked`) 返回 `text/plain` 格式片段。

**请求体 (JSON):**

```json
{
    "messages": [
        {"role": "user", "content": "你好，请详细介绍一下你自己以及你的优势特性。"}
    ]
}
```

**返回行为:**
每次 yield 推送模型的增量生成字符串，由前端拦截分块并拼装渲染。

---

## 📜 许可协议与致谢

- DeepSeek-R1 模型的商业使用版权与模型相关的许可细节请参考阅读 [DeepSeek 官方模型声明和 MIT 协议](./MODEL_CARD.md)。
- 本代码仓库的 Web 与 API 开源集成相关逻辑遵循 MIT 协议分发。
