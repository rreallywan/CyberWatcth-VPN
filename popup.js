// CyberWatcth VPN — Popup Script

let state    = {};
let servers  = [];
let filter   = "all";
let timerInt = null;

// ── Helpers ───────────────────────────────────────────────
function formatBytes(b) {
  if (b < 1024)       return b + " B";
  if (b < 1048576)    return (b / 1024).toFixed(1) + " KB";
  return (b / 1048576).toFixed(2) + " MB";
}

function formatTime(ms) {
  if (!ms) return "00:00:00";
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map(v => String(v).padStart(2, "0")).join(":");
}

function pingClass(ping) {
  if (ping <= 30) return "ping-low";
  if (ping <= 70) return "ping-mid";
  return "ping-high";
}

function fakeIp(serverId) {
  const map = {
    "us-ny":  "104.21.47.82",
    "uk-lon": "185.220.101.54",
    "de-fra": "194.165.16.11",
    "nl-ams": "82.102.21.213",
    "ca-tor": "23.111.8.102",
    "ng-lag": "197.255.208.44",
    "za-jnb": "196.223.14.75",
    "ke-nai": "197.248.9.21",
    "gh-acc": "154.120.14.3",
    "eg-cai": "196.219.48.7"
  };
  return map[serverId] || "0.0.0.0";
}

// ── Render servers ────────────────────────────────────────
function renderServers() {
  const list = document.getElementById("serverList");
  const filtered = filter === "all" ? servers : servers.filter(s => s.region === filter);
  list.innerHTML = filtered.map(s => `
    <div class="server-item ${state.serverId === s.id ? "active" : ""}" data-id="${s.id}">
      <div class="server-flag">${s.flag}</div>
      <div class="server-info">
        <div class="server-name">${s.name}</div>
        <div class="server-country">${s.country}</div>
      </div>
      <div class="server-ping ${pingClass(s.ping)}">${s.ping}ms</div>
      <div class="check-icon">✓</div>
    </div>
  `).join("");

  list.querySelectorAll(".server-item").forEach(el => {
    el.addEventListener("click", () => {
      const id = el.dataset.id;
      chrome.runtime.sendMessage({ type: "CHANGE_SERVER", serverId: id }, (res) => {
        if (res?.success) {
          state = res.state;
          renderAll();
        }
      });
    });
  });
}

// ── Render stats bar ─────────────────────────────────────
function renderStats() {
  document.getElementById("statDown").textContent = formatBytes(state.bytesIn  || 0);
  document.getElementById("statUp").textContent   = formatBytes(state.bytesOut || 0);
  document.getElementById("statTime").textContent = formatTime(state.connectionTime || 0);
}

// ── Render header ─────────────────────────────────────────
function renderHeader() {
  const server = servers.find(s => s.id === state.serverId);
  if (state.connected && server) {
    document.getElementById("displayIp").textContent = fakeIp(state.serverId);
    document.getElementById("headerLoc").textContent = `Location: ${server.flag} ${server.name}`;
  } else {
    document.getElementById("displayIp").textContent = "—.—.—.—";
    document.getElementById("headerLoc").textContent = "Location: —";
  }
}

// ── Render power button ───────────────────────────────────
function renderPower() {
  const ring  = document.getElementById("powerRing");
  const label = document.getElementById("powerLabel");
  ring.className  = "power-ring " + (state.connected ? "connected" : "disconnected");
  label.className = "power-label " + (state.connected ? "connected" : "disconnected");
  label.textContent = state.connected ? "CONNECTED" : "DISCONNECTED";
}

function setConnecting() {
  const ring  = document.getElementById("powerRing");
  const label = document.getElementById("powerLabel");
  ring.className  = "power-ring connecting";
  label.className = "power-label connecting";
  label.textContent = "CONNECTING...";
}

// ── Full render ───────────────────────────────────────────
function renderAll() {
  renderPower();
  renderHeader();
  renderStats();
  renderServers();
}

// ── Power button click ─────────────────────────────────────
document.getElementById("powerRing").addEventListener("click", () => {
  if (state.connected) {
    chrome.runtime.sendMessage({ type: "DISCONNECT" }, (res) => {
      if (res?.success) { state = res.state; renderAll(); }
    });
  } else {
    setConnecting();
    setTimeout(() => {
      chrome.runtime.sendMessage({ type: "CONNECT", serverId: state.serverId }, (res) => {
        if (res?.success) { state = res.state; renderAll(); }
      });
    }, 1200);
  }
});

// ── Tab filter buttons ─────────────────────────────────────
document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    filter = btn.dataset.filter;
    renderServers();
  });
});

// ── Live traffic updates from background ──────────────────
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "TRAFFIC_UPDATE") {
    state = msg.state;
    renderStats();
  }
});

// ── Local timer for smooth clock when connected ───────────
function startLocalTimer() {
  if (timerInt) clearInterval(timerInt);
  timerInt = setInterval(() => {
    if (state.connected && state.sessionStart) {
      state.connectionTime = Date.now() - state.sessionStart;
      document.getElementById("statTime").textContent = formatTime(state.connectionTime);
    }
  }, 1000);
}

// ── Init ──────────────────────────────────────────────────
chrome.runtime.sendMessage({ type: "GET_STATE" }, (res) => {
  state   = res.state;
  servers = res.servers;
  renderAll();
  startLocalTimer();
});
