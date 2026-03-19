const messagesArea = document.getElementById('messages-area');
const chatInput = document.getElementById('chat-input');
const sendButton = document.getElementById('send-button');

// 维护对话上下文
let messageHistory = [];

// 自动调节 textarea 高度
chatInput.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight) + 'px';
    if(this.value.trim() === '') {
        this.style.height = 'auto';
    }
});

// 处理回车发送 (Shift+Enter 换行)
chatInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

sendButton.addEventListener('click', sendMessage);

async function sendMessage() {
    const text = chatInput.value.trim();
    if (!text) return;

    // 清空输入框并重置高度
    chatInput.value = '';
    chatInput.style.height = 'auto';

    // 1. 在 UI 渲染用户消息
    appendMessage('user', text);
    
    // 更新上下文
    messageHistory.push({ role: 'user', content: text });

    // 2. 准备 AI 回复的 UI 容器
    const aiMessageEl = createMessageElement('ai', '');
    const contentContainer = aiMessageEl.querySelector('.message-content');
    
    // 添加思考中动画
    contentContainer.innerHTML = `
        <div class="thinking">
            <span></span><span></span><span></span>
        </div>
    `;
    messagesArea.appendChild(aiMessageEl);
    scrollToBottom();

    // 3. 发起请求并流式读取
    try {
        const response = await fetch('http://localhost:8000/chat/stream', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: messageHistory })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        // 移除思考动画，准备接受文本
        contentContainer.innerHTML = '';
        let fullAIResponse = '';

        // 读取流
        const reader = response.body.getReader();
        const decoder = new TextDecoder('utf-8');

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            
            const chunk = decoder.decode(value, { stream: true });
            fullAIResponse += chunk;
            
            // 增量渲染，使用 marked 处理 Markdown
            // note: 在这里实时渲染完整的 markdown 可能会有短暂跳动，但对于轻量应用足够流式展现
            contentContainer.innerHTML = marked.parse(fullAIResponse);
            
            // 代码块高亮可以在此后补充（如果引用了 highlight.js 等）
            
            scrollToBottom();
        }

        // 保存 AI 回复上下文
        messageHistory.push({ role: 'assistant', content: fullAIResponse });

    } catch (error) {
        console.error('Error fetching stream:', error);
        contentContainer.innerHTML = `<span style="color: #ef4444;">连接后端失败，请确保 FastAPI 正在运行 (uvicorn api:app --reload)。<br>错误信息: ${error.message}</span>`;
        scrollToBottom();
    }
}

function appendMessage(role, content) {
    const msgEl = createMessageElement(role, content);
    messagesArea.appendChild(msgEl);
    scrollToBottom();
}

function createMessageElement(role, content) {
    const div = document.createElement('div');
    div.className = `message ${role}-message`;
    
    const avatarSvg = role === 'user' 
        ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`
        : `<img src="https://api.dicebear.com/7.x/bottts/svg?seed=DeepSeek&backgroundColor=transparent" alt="AI">`;

    div.innerHTML = `
        <div class="message-avatar">
            ${avatarSvg}
        </div>
        <div class="message-bubble">
            <div class="message-content">${role === 'user' ? escapeHtml(content) : content}</div>
        </div>
    `;
    return div;
}

function scrollToBottom() {
    messagesArea.scrollTop = messagesArea.scrollHeight;
}

function escapeHtml(unsafe) {
    return unsafe
         .replace(/&/g, "&amp;")
         .replace(/</g, "&lt;")
         .replace(/>/g, "&gt;")
         .replace(/"/g, "&quot;")
         .replace(/'/g, "&#039;")
         .replace(/\n/g, "<br>");
}
