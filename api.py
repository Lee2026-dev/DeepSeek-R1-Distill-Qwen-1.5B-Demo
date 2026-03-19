from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import List, Dict
import threading
from transformers import pipeline, TextIteratorStreamer

app = FastAPI()

# 允许跨域
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

pipe = None

@app.on_event("startup")
def load_model():
    global pipe
    print("正在加载模型...")
    # 这里直接使用本地路径加载模型
    pipe = pipeline("text-generation", model="./model")
    print("模型加载完成！")

class ChatRequest(BaseModel):
    messages: List[Dict[str, str]]

@app.post("/chat/stream")
async def chat_stream(request: ChatRequest):
    global pipe
    
    # TextIteratorStreamer 需要实例化在每个请求内部以防串漏
    streamer = TextIteratorStreamer(pipe.tokenizer, skip_prompt=True, timeout=60.0)
    
    kwargs = dict(
        streamer=streamer,
        max_new_tokens=1024,
        do_sample=True,
        temperature=0.7,
        top_p=0.9
    )
    
    # 后台开启推理线程
    thread = threading.Thread(target=pipe, args=(request.messages,), kwargs=kwargs)
    thread.start()

    # 生成器 yield 模型产生的文本
    async def generate():
        for new_text in streamer:
            # 去掉模型末尾可能附带的特殊Token标记，并切断流以防止重复输出
            if "<｜end▁of▁sentence｜>" in new_text:
                new_text = new_text.split("<｜end▁of▁sentence｜>")[0]
                if new_text:
                    yield new_text
                break

            if "<|im_end|>" in new_text:
                new_text = new_text.split("<|im_end|>")[0]
                if new_text:
                    yield new_text
                break
                
            if "<|endoftext|>" in new_text:
                new_text = new_text.split("<|endoftext|>")[0]
                if new_text:
                    yield new_text
                break
                
            if new_text:
                yield new_text

    return StreamingResponse(generate(), media_type="text/plain")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
