// === detail.js 完整修正版 ===

// 获取 URL 参数中的节气名
const urlParams = new URLSearchParams(window.location.search);
const solar = urlParams.get('solar');

// 元素引用
const nameEl = document.getElementById('solar-name');
const descEl = document.getElementById('solar-desc');
const imgEl = document.getElementById('solar-img');
const chatBox = document.getElementById('chat-messages');
const input = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');

// 数据容器
let solarData = {};
let aiReplyData = {};

// 异步加载 JSON 数据
Promise.all([
  fetch('assets/data/solarData.json').then(res => res.json()),
  fetch('assets/data/aiReply.json').then(res => res.json())
]).then(([solarJson, aiJson]) => {
  solarData = solarJson;
  aiReplyData = aiJson;
  renderSolarInfo();
  autoDialogue();
});

// === 渲染节气信息 ===
function renderSolarInfo() {
  if (!solar) return;
  nameEl.textContent = solar;
  descEl.textContent = solarData[solar] || "该节气暂无详细介绍。";
  imgEl.src = `assets/images/${solar}.jpeg`;
}

// === 聊天功能 ===
sendBtn.addEventListener("click", async () => {
  const text = input.value.trim();
  if (!text) return;

  appendMsg("user", text);
  input.value = "";

  // 向后端 askAI 函数发送请求
  const reply = await askAI(`你是节气讲解官，请介绍与“${solar}”节气相关的：${text}`);
  appendMsg("bot", reply);
});

// === 调用后端AI接口 ===
async function askAI(question) {
  try {
    const res = await fetch("/api/askSolarAI", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: question })
    });
    const data = await res.json();
    return data.output || "暂时无法获取节气信息，请稍后再试。";
  } catch (e) {
    console.error(e);
    return "请求失败，请检查网络或稍后再试。";
  }
}

// === 统一消息气泡样式 ===
function appendMsg(role, text) {
  const div = document.createElement("div");
  div.className = role;
  div.textContent = text;
  div.style.margin = "8px 0";
  div.style.padding = "10px 14px";
  div.style.borderRadius = "12px";
  div.style.maxWidth = "70%";
  div.style.lineHeight = "1.6";

  // ✅ 区分用户和 AI 气泡
  if (role === "user") {
    div.style.background = "#e6d9c7";
    div.style.alignSelf = "flex-end";
    div.style.textAlign = "right";
  } else {
    div.style.background = "#f9f7f2";
    div.style.alignSelf = "flex-start";
    div.style.textAlign = "left";
  }

  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}

// === 自动问答模拟 ===
function autoDialogue() {
  if (!solar) return;
  appendMsg("bot", `你好～欢迎了解「${solar}」🌿`);
  setTimeout(() => {
    appendMsg("user", "这个节气有什么饮食与养生文化？");
    setTimeout(() => {
      const replies = aiReplyData[solar] || ["这个节气的习俗非常有趣呢！"];
      appendMsg("bot", replies[0]);
      if (replies[1]) {
        setTimeout(() => appendMsg("bot", replies[1]), 1200);
      }
    }, 800);
  }, 1000);
}

// === 音乐控制 ===
const musicBtn = document.getElementById("music-btn");
const music = document.getElementById("bg-music");
let playing = false;

if (musicBtn && music) {
  musicBtn.addEventListener("click", () => {
    playing ? music.pause() : music.play();
    playing = !playing;
    musicBtn.style.background = playing
      ? "rgba(250,230,200,0.9)"
      : "rgba(255,255,255,0.7)";
  });
}

// === 样式保护：确保聊天容器为 flex 布局 ===
const chatStyleFix = document.createElement("style");
chatStyleFix.textContent = `
.chat-messages {
  display: flex !important;
  flex-direction: column !important;
  align-items: stretch;
  gap: 6px;
}
`;
document.head.appendChild(chatStyleFix);
