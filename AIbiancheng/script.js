const works = [
  {
    title: "智能仪表盘设计",
    desc: "企业级数据洞察面板，支持实时卡片与指标联动。",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1400&q=80"
  },
  {
    title: "AI 内容工作台",
    desc: "将提示词、素材和生成结果整合在同一工作流界面。",
    image: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1400&q=80"
  },
  {
    title: "移动端健康 App",
    desc: "强调微交互反馈与可视化进度的轻量化体验设计。",
    image: "https://images.unsplash.com/photo-1551650975-87deedd944c3?auto=format&fit=crop&w=1400&q=80"
  },
  {
    title: "品牌官网改版",
    desc: "从视觉语言到组件体系的全链路重构方案。",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1400&q=80"
  },
  {
    title: "知识库问答系统",
    desc: "结合检索增强与多轮上下文记忆的交互原型。",
    image: "https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=1400&q=80"
  },
  {
    title: "可视化代码编辑器",
    desc: "面向设计师的低门槛组件编排与实时预览工具。",
    image: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1400&q=80"
  }
];

const mainImage = document.getElementById("mainImage");
const mainTitle = document.getElementById("mainTitle");
const mainDesc = document.getElementById("mainDesc");
const thumbs = document.getElementById("thumbs");
const dotsWrap = document.getElementById("dots");
const toggleAutoplay = document.getElementById("toggleAutoplay");
const leftBtn = document.querySelector(".carousel-arrow.left");
const rightBtn = document.querySelector(".carousel-arrow.right");
const zoomBtn = document.getElementById("zoomBtn");
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxClose = document.getElementById("lightboxClose");

let index = 0;
let autoplay = true;
let timer = null;
let dragStartX = 0;
let lastUserMessage = "";
const chatHistory = [];

const touchContainer = document.querySelector(".carousel-main");

function lazyLoadImage(src) {
  const img = new Image();
  img.src = src;
  img.onload = () => {
    mainImage.classList.remove("loaded");
    mainImage.src = src;
    requestAnimationFrame(() => mainImage.classList.add("loaded"));
  };
}

function renderSlides() {
  const current = works[index];
  mainTitle.textContent = current.title;
  mainDesc.textContent = current.desc;
  lazyLoadImage(current.image);

  document.querySelectorAll(".thumb-item").forEach((item, i) => {
    item.classList.toggle("active", i === index);
  });
  document.querySelectorAll(".dot").forEach((dot, i) => {
    dot.classList.toggle("active", i === index);
  });
}

function nextSlide(step = 1) {
  index = (index + step + works.length) % works.length;
  renderSlides();
}

function startAuto() {
  stopAuto();
  timer = setInterval(() => nextSlide(1), 4000);
}

function stopAuto() {
  if (timer) clearInterval(timer);
}

function syncAutoplayText() {
  toggleAutoplay.textContent = autoplay ? "暂停" : "播放";
  toggleAutoplay.setAttribute("aria-label", autoplay ? "暂停自动播放" : "播放自动播放");
}

works.forEach((w, i) => {
  const thumb = document.createElement("button");
  thumb.className = "thumb-item";
  thumb.setAttribute("aria-label", w.title);
  thumb.innerHTML = `<img src="${w.image}" loading="lazy" alt="${w.title}" /><span>${w.title}</span>`;
  thumb.addEventListener("click", () => {
    index = i;
    renderSlides();
  });
  thumbs.appendChild(thumb);

  const dot = document.createElement("button");
  dot.className = "dot";
  dot.setAttribute("aria-label", `跳转到作品 ${i + 1}`);
  dot.addEventListener("click", () => {
    index = i;
    renderSlides();
  });
  dotsWrap.appendChild(dot);
});

leftBtn.addEventListener("click", () => nextSlide(-1));
rightBtn.addEventListener("click", () => nextSlide(1));

toggleAutoplay.addEventListener("click", () => {
  autoplay = !autoplay;
  syncAutoplayText();
  if (autoplay) startAuto();
  else stopAuto();
});

zoomBtn.addEventListener("click", () => {
  lightboxImage.src = works[index].image;
  lightbox.classList.add("open");
});

lightboxClose.addEventListener("click", () => lightbox.classList.remove("open"));
lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) lightbox.classList.remove("open");
});

touchContainer.addEventListener("mousedown", (e) => {
  dragStartX = e.clientX;
});

touchContainer.addEventListener("mouseup", (e) => {
  const offset = e.clientX - dragStartX;
  if (Math.abs(offset) > 45) {
    nextSlide(offset > 0 ? -1 : 1);
  }
});

touchContainer.addEventListener("touchstart", (e) => {
  dragStartX = e.touches[0].clientX;
});

touchContainer.addEventListener("touchend", (e) => {
  const offset = e.changedTouches[0].clientX - dragStartX;
  if (Math.abs(offset) > 45) {
    nextSlide(offset > 0 ? -1 : 1);
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") nextSlide(-1);
  if (e.key === "ArrowRight") nextSlide(1);
});

renderSlides();
syncAutoplayText();
startAuto();

const chatMessages = document.getElementById("chatMessages");
const chatInput = document.getElementById("chatInput");
const sendBtn = document.getElementById("sendBtn");
const typingIndicator = document.getElementById("typingIndicator");
const historyList = document.getElementById("historyList");
const clearChat = document.getElementById("clearChat");
const settingsBtn = document.getElementById("settingsBtn");
const regenBtn = document.getElementById("regenBtn");
const modelStatus = document.getElementById("modelStatus");

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function renderMarkdown(text) {
  let html = escapeHtml(text);
  html = html.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
  html = html.replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
  html = html.replace(/\n/g, "<br>");
  return html;
}

function addMessage(role, content) {
  const article = document.createElement("article");
  article.className = `msg ${role}`;
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.innerHTML = role === "ai" ? renderMarkdown(content) : escapeHtml(content).replace(/\n/g, "<br>");
  article.appendChild(bubble);
  chatMessages.appendChild(article);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function setStatus(text) {
  typingIndicator.textContent = `状态：${text}`;
}

async function requestAiReply(message) {
  const apiUrl =
    window.location.port === "3000"
      ? "/api/chat"
      : "http://localhost:3000/api/chat";

  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message,
      history: chatHistory.slice(-12)
    })
  });
  const raw = await response.text();
  let data = {};
  try {
    data = raw ? JSON.parse(raw) : {};
  } catch (_error) {
    throw new Error(`服务返回非 JSON（HTTP ${response.status}）`);
  }

  if (!response.ok) {
    throw new Error(data?.error || `请求失败（HTTP ${response.status}）`);
  }
  if (data?.model) {
    modelStatus.textContent = `模型：${data.model} · Ready`;
  }
  return data.reply;
}

async function submitChat() {
  const text = chatInput.value.trim();
  if (!text) return;
  lastUserMessage = text;
  addMessage("user", text);
  chatHistory.push({ role: "user", content: text });
  const li = document.createElement("li");
  li.textContent = text.slice(0, 16) + (text.length > 16 ? "..." : "");
  historyList.prepend(li);
  chatInput.value = "";

  setStatus("输入中");
  modelStatus.textContent = "模型：Connecting · Thinking";
  sendBtn.disabled = true;

  try {
    setStatus("生成中");
    const response = await requestAiReply(text);
    addMessage("ai", response);
    chatHistory.push({ role: "assistant", content: response });
    setStatus("完成");
  } catch (error) {
    addMessage("ai", `请求失败：${error.message}`);
    setStatus("完成");
    modelStatus.textContent = "模型：Error · Check Server";
  } finally {
    sendBtn.disabled = false;
  }
}

sendBtn.addEventListener("click", submitChat);
chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.ctrlKey) {
    e.preventDefault();
    submitChat();
  }
});

clearChat.addEventListener("click", () => {
  chatMessages.innerHTML = "";
  chatHistory.length = 0;
  addMessage("ai", "对话已清空。随时继续你的提问。");
  historyList.innerHTML = "<li>对话已清空</li>";
  setStatus("完成");
});

settingsBtn.addEventListener("click", () => {
  alert("示例设置面板：可扩展温度、回复长度与模型版本参数。");
});

regenBtn.addEventListener("click", async () => {
  if (!lastUserMessage) return;
  setStatus("生成中");
  modelStatus.textContent = "模型：Connecting · Regenerating";
  try {
    const response = await requestAiReply(lastUserMessage);
    addMessage("ai", `重新生成结果：\n${response}`);
    chatHistory.push({ role: "assistant", content: response });
    setStatus("完成");
  } catch (error) {
    addMessage("ai", `重新生成失败：${error.message}`);
    setStatus("完成");
    modelStatus.textContent = "模型：Error · Check Server";
  }
});
