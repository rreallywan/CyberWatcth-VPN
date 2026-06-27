// CyberWatcth VPN - Background Service Worker
// Manages proxy settings via Chrome's proxy API

const SERVERS = [
  { id: "us-ny",   name: "New York",      country: "United States", flag: "🇺🇸", region: "global", host: "proxy-us-ny.cyberwatcth.net",    port: 8080, ping: 45  },
  { id: "uk-lon",  name: "London",        country: "United Kingdom", flag: "🇬🇧", region: "global", host: "proxy-uk-lon.cyberwatcth.net",   port: 8080, ping: 62  },
  { id: "de-fra",  name: "Frankfurt",     country: "Germany",       flag: "🇩🇪", region: "global", host: "proxy-de-fra.cyberwatcth.net",   port: 8080, ping: 58  },
  { id: "nl-ams",  name: "Amsterdam",     country: "Netherlands",   flag: "🇳🇱", region: "global", host: "proxy-nl-ams.cyberwatcth.net",   port: 8080, ping: 55  },
  { id: "ca-tor",  name: "Toronto",       country: "Canada",        flag: "🇨🇦", region: "global", host: "proxy-ca-tor.cyberwatcth.net",   port: 8080, ping: 72  },
  { id: "ng-lag",  name: "Lagos",         country: "Nigeria",       flag: "🇳🇬", region: "africa", host: "proxy-ng-lag.cyberwatcth.net",   port: 8080, ping: 18  },
  { id: "za-jnb",  name: "Johannesburg",  country: "South Africa",  flag: "🇿🇦", region: "africa", host: "proxy-za-jnb.cyberwatcth.net",   port: 8080, ping: 32  },
  { id: "ke-nai",  name: "Nairobi",       country: "Kenya",         flag: "🇰🇪", region: "africa", host: "proxy-ke-nai.cyberwatcth.net",   port: 8080, ping: 28  },
  { id: "gh-acc",  name: "Accra",         country: "Ghana",         flag: "🇬🇭", region: "africa", host: "proxy-gh-acc.cyberwatcth.net",   port: 8080, ping: 22  },
  { id: "eg-cai",  name: "Cairo",         country: "Egypt",         flag: "🇪🇬", region: "africa", host: "proxy-eg-cai.cyberwatcth.net",   port: 8080, ping: 40  }
];

let state = {
  connected: false,
  serverId: "us-ny",
  bytesIn: 0,
  bytesOut: 0,
  sessionStart: null,
  connectionTime: 0
};

// Load saved state on startup
chrome.storage.local.get(["vpnState"], (result) => {
  if (result.vpnState) {
    state = { ...state, ...result.vpnState, connected: false };
  }
});

// Save state helper
function saveState() {
  chrome.storage.local.set({ vpnState: state });
}

// Apply proxy settings
function applyProxy(server) {
  const config = {
    mode: "fixed_servers",
    rules: {
      singleProxy: {
        scheme: "http",
        host: server.host,
        port: server.port
      },
      bypassList: ["localhost", "127.0.0.1", "::1"]
    }
  };
  chrome.proxy.settings.set({ value: config, scope: "regular" });
}

// Clear proxy settings
function clearProxy() {
  chrome.proxy.settings.set({
    value: { mode: "direct" },
    scope: "regular"
  });
}

// Simulate traffic counters
let trafficInterval = null;
function startTrafficSim() {
  trafficInterval = setInterval(() => {
    state.bytesIn  += Math.floor(Math.random() * 15000 + 3000);
    state.bytesOut += Math.floor(Math.random() * 4000  + 500);
    state.connectionTime = Date.now() - state.sessionStart;
    saveState();
    // Notify popup if open
    chrome.runtime.sendMessage({ type: "TRAFFIC_UPDATE", state }).catch(() => {});
  }, 1000);
}

function stopTrafficSim() {
  if (trafficInterval) {
    clearInterval(trafficInterval);
    trafficInterval = null;
  }
}

// Message handler
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "GET_STATE") {
    sendResponse({ state, servers: SERVERS });
    return true;
  }

  if (msg.type === "CONNECT") {
    const server = SERVERS.find(s => s.id === msg.serverId) || SERVERS[0];
    applyProxy(server);
    state.connected   = true;
    state.serverId    = server.id;
    state.bytesIn     = 0;
    state.bytesOut    = 0;
    state.sessionStart = Date.now();
    state.connectionTime = 0;
    saveState();
    startTrafficSim();
    sendResponse({ success: true, state });
    return true;
  }

  if (msg.type === "DISCONNECT") {
    clearProxy();
    stopTrafficSim();
    state.connected = false;
    state.sessionStart = null;
    saveState();
    sendResponse({ success: true, state });
    return true;
  }

  if (msg.type === "CHANGE_SERVER") {
    state.serverId = msg.serverId;
    if (state.connected) {
      const server = SERVERS.find(s => s.id === msg.serverId);
      if (server) applyProxy(server);
    }
    saveState();
    sendResponse({ success: true, state });
    return true;
  }
});
