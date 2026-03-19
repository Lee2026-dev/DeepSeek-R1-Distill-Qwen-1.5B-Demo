import requests
import json
import sys

url = "http://127.0.0.1:8000/chat/stream"
data = {
    "messages": [
        {"role": "user", "content": "你好，请简单介绍一下你自己。"}
    ]
}

response = requests.post(url, json=data, stream=True)
for chunk in response.iter_content(chunk_size=1024, decode_unicode=True):
    sys.stdout.write(chunk)
    sys.stdout.flush()
print("\n--- DONE ---")
