from transformers import pipeline, TextStreamer

pipe = pipeline("text-generation", model="./model")

streamer = TextStreamer(pipe.tokenizer, skip_prompt=True, skip_special_tokens = True)

messages = [
    {"role": "user", "content": "请用中文详细介绍一下你自己，以及你的优势是什么？"},
]

print("🤖 AI 回复：")

pipe(
    messages, 
    streamer=streamer, 
    max_new_tokens=512
)