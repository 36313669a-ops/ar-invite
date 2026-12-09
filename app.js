/* =========================================================
   記憶徵集所 · 卷卷 AR 邀請
   ========================================================= */

// ---- 對話內容（依活動海報整理）----
const LINES = [
  "嗨！我是卷卷，記憶徵集所的整理員哦～ 🤍",
  "國家圖書館誠摯邀請您蒞臨「2027 台北國際書展」的記憶徵集所！",
  "這裡收藏著大家的記憶，讓我們一起探索臺灣的歷史，重拾文獻中的時光故事。",
  "📅 活動日期：2027.02.16（二）– 02.21（日）",
  "📍 活動地點：台北世貿一館 C1034 展位",
  "你可以帶著家中的老照片或文件來，讓典藏員藏藏幫你諮詢收藏品！補補和刷刷也會在現場等你哦。",
  "敬邀蒞臨，我們在記憶徵集所等你！"
];

const TYPE_SPEED = 40; // 打字速度（毫秒/字）

// ---- DOM ----
const scene      = document.querySelector("a-scene");
const cardTarget = document.getElementById("card-target");
const juanjuan   = document.getElementById("juanjuan");
const juanImg    = document.getElementById("juanjuan-img");
const loading    = document.getElementById("loading");
const scanHint   = document.getElementById("scan-hint");
const dialog     = document.getElementById("dialog");
const dialogText = document.getElementById("dialog-text");
const nextHint   = document.getElementById("next-hint");

// ---- 狀態 ----
let found        = false;
let dialogOpen   = false;
let typing       = false;
let lineIndex    = 0;
let typeTimer    = null;
let hasPopped    = false;

// ---- 依圖片比例自動調整卷卷寬度（避免變形）----
function fitCharacterAspect() {
  const apply = () => {
    if (juanImg.naturalWidth && juanImg.naturalHeight) {
      const h = parseFloat(juanjuan.getAttribute("height"));
      const w = h * (juanImg.naturalWidth / juanImg.naturalHeight);
      juanjuan.setAttribute("width", w.toFixed(3));
    }
  };
  if (juanImg.complete) apply();
  else juanImg.addEventListener("load", apply);
}
fitCharacterAspect();

// ---- AR 啟動狀態 ----
scene.addEventListener("arReady", () => {
  loading.classList.add("hidden");
});

scene.addEventListener("arError", () => {
  loading.classList.remove("hidden");
  loading.textContent = "無法開啟相機，請允許相機權限並使用 HTTPS 網址開啟。";
});

// ---- 邀請卡被偵測到 ----
cardTarget.addEventListener("targetFound", () => {
  found = true;
  scanHint.classList.add("hidden");

  if (!hasPopped) {
    hasPopped = true;
    juanjuan.emit("pop");                       // 放大 + 跳出
    setTimeout(() => juanjuan.emit("float"), 900); // 跳出後開始輕微浮動
  }
});

// ---- 邀請卡離開畫面 ----
cardTarget.addEventListener("targetLost", () => {
  found = false;
  if (!dialogOpen && hasPopped) {
    scanHint.textContent = "把邀請卡對準鏡頭，卷卷還在等你！";
    scanHint.classList.remove("hidden");
  }
});

// ---- 點擊/觸控互動 ----
document.addEventListener("pointerup", onTap);

function onTap(e) {
  // 卷卷尚未出現時不回應
  if (!found && !dialogOpen) return;

  if (!dialogOpen) {
    openDialog();
    return;
  }

  // 正在打字 → 直接顯示完整文字
  if (typing) {
    finishTyping();
    return;
  }

  // 下一句
  lineIndex++;
  if (lineIndex >= LINES.length) {
    closeDialog();
  } else {
    typeLine(LINES[lineIndex]);
  }
}

// ---- 對話框控制 ----
function openDialog() {
  dialogOpen = true;
  dialog.classList.remove("hidden");
  lineIndex = 0;
  typeLine(LINES[0]);
}

function closeDialog() {
  dialogOpen = false;
  dialog.classList.add("hidden");
  clearInterval(typeTimer);
  typing = false;
  if (!found) {
    scanHint.textContent = "再次點擊可重新聽卷卷說話";
  }
}

function typeLine(text) {
  clearInterval(typeTimer);
  typing = true;
  nextHint.classList.add("hidden");
  dialogText.textContent = "";

  const chars = Array.from(text); // 正確處理中文與 emoji
  let i = 0;

  typeTimer = setInterval(() => {
    i++;
    dialogText.textContent = chars.slice(0, i).join("");
    if (i >= chars.length) finishTyping();
  }, TYPE_SPEED);
}

function finishTyping() {
  clearInterval(typeTimer);
  typing = false;
  dialogText.textContent = LINES[lineIndex];
  nextHint.textContent = lineIndex === LINES.length - 1 ? "點擊畫面結束 ✕" : "點擊畫面繼續 ▸";
  nextHint.classList.remove("hidden");
}