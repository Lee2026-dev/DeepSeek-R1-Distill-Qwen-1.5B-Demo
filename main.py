# Use a pipeline as a high-level helper
from transformers import pipeline

pipe = pipeline("text-generation", model="./model")
messages = [
    {"role": "user", "content": "请用中文详细介绍一下你自己，以及你的优势是什么？"},
]
result = pipe(messages, max_new_tokens=20)

# 核心修改 2：把结果打印出来
print("\n🤖 原始输出结果：")
print(result[0]['generated_text'][-1]['content'])