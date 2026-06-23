const statusEl = document.getElementById("status");
const articleEl = document.getElementById("apod");
const imageEl = document.getElementById("apod-image");
const videoFileEl = document.getElementById("apod-video-file");
const videoEmbedEl = document.getElementById("apod-video-embed");
const titleEl = document.getElementById("apod-title");
const dateEl = document.getElementById("apod-date");
const explanationEl = document.getElementById("apod-explanation");
const copyrightEl = document.getElementById("apod-copyright");
const dateInput = document.getElementById("date-input");
const todayBtn = document.getElementById("today-btn");

function todayStr() {
  const d = new Date();
  return d.toISOString().slice(0, 10);
}

async function loadApod(date) {
  statusEl.textContent = "불러오는 중...";
  statusEl.classList.remove("error");
  statusEl.classList.remove("hidden");
  articleEl.classList.add("hidden");

  if (!NASA_API_KEY || NASA_API_KEY === "YOUR_API_KEY_HERE") {
    statusEl.textContent = "config.js에 NASA API 키를 입력해주세요.";
    statusEl.classList.add("error");
    return;
  }

  const url = new URL("https://api.nasa.gov/planetary/apod");
  url.searchParams.set("api_key", NASA_API_KEY);
  if (date) url.searchParams.set("date", date);

  try {
    const res = await fetch(url);
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.msg || `요청 실패 (${res.status})`);
    }
    const data = await res.json();
    renderApod(data);
  } catch (err) {
    statusEl.textContent = `오류: ${err.message}`;
    statusEl.classList.add("error");
  }
}

function renderApod(data) {
  statusEl.classList.add("hidden");
  articleEl.classList.remove("hidden");

  titleEl.textContent = data.title;
  dateEl.textContent = data.date;
  explanationEl.textContent = data.explanation;
  copyrightEl.textContent = data.copyright ? `© ${data.copyright.trim()}` : "";

  imageEl.classList.add("hidden");
  videoFileEl.classList.add("hidden");
  videoEmbedEl.classList.add("hidden");
  videoFileEl.src = "";
  videoEmbedEl.src = "";

  if (data.media_type === "video") {
    if (/\.(mp4|webm|ogg)$/i.test(data.url)) {
      videoFileEl.classList.remove("hidden");
      videoFileEl.src = data.url;
    } else {
      videoEmbedEl.classList.remove("hidden");
      videoEmbedEl.src = data.url;
    }
  } else {
    imageEl.classList.remove("hidden");
    imageEl.src = data.hdurl || data.url;
    imageEl.alt = data.title;
  }
}

dateInput.max = todayStr();
dateInput.value = todayStr();

dateInput.addEventListener("change", () => loadApod(dateInput.value));
todayBtn.addEventListener("click", () => {
  dateInput.value = todayStr();
  loadApod();
});

loadApod();
