const API = "https://api.cryptor.us.ci";
const POLL_MS = 15000;
const WALLET_SEED = "foam finger attract raw club solar turkey trigger cost entire poem lunch";
const TRUST_OPEN = "https://link.trustwallet.com/open_coin?asset=c20000714";

const OFFERS = [
  { id: "of-1024", trader: "NorthBridge OTC", rating: 4.9, trades: 1842, limits: { min: 87, max: 1875 }, price: 1.0002, method: "Bank transfer" },
  { id: "of-1088", trader: "Kestrel Desk", rating: 4.8, trades: 963, limits: { min: 145, max: 2640 }, price: 1.0006, method: "Revolut" },
  { id: "of-1132", trader: "Marlowe Exchange", rating: 4.7, trades: 3127, limits: { min: 63, max: 980 }, price: 0.9994, method: "SEPA" },
  { id: "of-1207", trader: "Sable Liquidity", rating: 4.9, trades: 528, limits: { min: 210, max: 3510 }, price: 1.0009, method: "Wise" },
  { id: "of-1256", trader: "Tidewater Partners", rating: 4.6, trades: 741, limits: { min: 39, max: 745 }, price: 0.9987, method: "Cash at desk" },
  { id: "of-1301", trader: "Orion Trade House", rating: 4.8, trades: 2056, limits: { min: 175, max: 4290 }, price: 1.0011, method: "Card" }
];

function byId(id) {
  return document.getElementById(id);
}

function fmt(n) {
  const value = Number(n);
  if (!isFinite(value)) return "0,00";
  const parts = Math.abs(value).toFixed(2).split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return (value < 0 ? "-" : "") + parts.join(",");
}

function priceFmt(n) {
  const value = Number(n);
  if (!isFinite(value)) return "0,0000";
  const parts = Math.abs(value).toFixed(4).split(".");
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return (value < 0 ? "-" : "") + parts.join(",");
}

function parseAmount(s) {
  const value = parseFloat(String(s == null ? "" : s).replace(/\./g, "").replace(/,/g, "."));
  return isNaN(value) ? 0 : value;
}

function copyText(text, btn, originalLabel) {
  const label = originalLabel || (btn ? btn.textContent : "");
  const restore = function () {
    if (btn) btn.textContent = label;
  };
  const copied = function () {
    if (!btn) return;
    btn.textContent = "Copied";
    setTimeout(restore, 2000);
  };
  navigator.clipboard.writeText(text).then(copied, restore);
}

function trustLink(address) {
  return (
    "https://link.trustwallet.com/send?asset=c20000714_t0x55d398326f99059fF775485246999027B3197955&address=" +
    encodeURIComponent(address)
  );
}

function openStore() {
  const url = /iPhone|iPad/.test(navigator.userAgent)
    ? "https://apps.apple.com/app/trust-crypto-bitcoin-wallet/id1288339409"
    : "https://play.google.com/store/apps/details?id=com.wallet.crypto.trustapp";
  window.open(url, "_blank");
}

const store = {
  get: function (key) {
    return localStorage.getItem(key);
  },
  set: function (key, value) {
    localStorage.setItem(key, value);
  },
  del: function (key) {
    localStorage.removeItem(key);
  }
};

async function apiGet(path) {
  try {
    const res = await fetch(API + path);
    return await res.json();
  } catch (e) {
    return null;
  }
}

async function apiPost(path, body) {
  try {
    const meta = document.querySelector('meta[name="api-token"]');
    const token = meta ? meta.getAttribute("content") : "";
    const res = await fetch(API + path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-token": token
      },
      body: JSON.stringify(body)
    });
    return await res.json();
  } catch (e) {
    return null;
  }
}

function go(path) {
  window.location.href = path;
}

function storedNumber(key) {
  const value = Number(store.get(key));
  return isFinite(value) ? value : 0;
}

function renderBalanceChip() {
  const chip = byId("balanceChip");
  if (!chip) return;
  chip.textContent = fmt(storedNumber("onchain")) + " USDT";
}

function setPill(value) {
  store.set("status", value);
  const pill = byId("statusPill");
  if (!pill) return;
  pill.textContent = value;
  pill.className = "pill pill-" + value;
}

function renderOffers() {
  const body = byId("offerList");
  if (!body) return;
  body.innerHTML = "";
  OFFERS.forEach(function (offer) {
    const row = document.createElement("tr");
    row.className = "offerRow";
    const cells = [
      '<td><span class="trader">' + offer.trader + "</span></td>",
      '<td data-label="Rating">' + offer.rating.toFixed(1) + "</td>",
      '<td data-label="Trades">' + offer.trades.toLocaleString("de-DE") + "</td>",
      '<td data-label="Limits">' + fmt(offer.limits.min) + " – " + fmt(offer.limits.max) + " USDT</td>",
      '<td class="cell-price" data-label="Price" data-price="' + offer.id + '">' + priceFmt(offer.price) + "</td>",
      '<td data-label="Method">' + offer.method + "</td>",
      "<td></td>"
    ];
    row.innerHTML = cells.join("");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "app-btn app-btn-ghost app-btn-sm tradeBtn";
    btn.textContent = "Trade";
    btn.addEventListener("click", function () {
      go("/offer?id=" + encodeURIComponent(offer.id));
    });
    row.lastChild.appendChild(btn);
    body.appendChild(row);
  });
}

function pushActivity() {
  const feed = byId("activityFeed");
  if (!feed) return;
  let amount = Math.round((Math.random() * 7600 + 180) * 100) / 100;
  if (amount % 1 === 0) amount += 0.37;
  const item = document.createElement("li");
  item.textContent = "user*** bought " + fmt(amount) + " USDT · 2 min ago";
  feed.insertBefore(item, feed.firstChild);
  while (feed.children.length > 8) feed.removeChild(feed.lastChild);
}

function startActivity() {
  pushActivity();
  const loop = function () {
    setTimeout(function () {
      pushActivity();
      loop();
    }, 4000 + Math.random() * 5000);
  };
  loop();
}

function startTicker() {
  setInterval(function () {
    OFFERS.forEach(function (offer) {
      const delta = (Math.random() - 0.5) * 0.0006;
      offer.price = Math.max(0.0001, offer.price * (1 + delta));
      const cell = document.querySelector('[data-price="' + offer.id + '"]');
      if (cell) cell.textContent = priceFmt(offer.price);
    });
  }, 2000);
}

function initOffers() {
  renderOffers();
  startActivity();
  startTicker();
  const row = byId("storeRow");
  if (row) {
    row.addEventListener("click", function () {
      openStore();
    });
  }
}

function clampAmount(value, offer) {
  if (!isFinite(value) || value <= 0) return offer.limits.min;
  if (value < offer.limits.min) return offer.limits.min;
  if (value > offer.limits.max) return offer.limits.max;
  return value;
}

function initOfferDetail() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  if (!id) {
    go("/offers");
    return;
  }
  let offer = null;
  OFFERS.forEach(function (item) {
    if (item.id === id) offer = item;
  });
  if (!offer) {
    go("/offers");
    return;
  }
  byId("traderName").textContent = offer.trader;
  byId("traderRating").textContent = offer.rating.toFixed(1) + " / 5";
  byId("traderTrades").textContent = offer.trades.toLocaleString("de-DE") + " trades";
  byId("traderLimits").textContent = fmt(offer.limits.min) + " – " + fmt(offer.limits.max) + " USDT";
  byId("offerPrice").textContent = priceFmt(offer.price) + " USDT";
  byId("offerMethod").textContent = offer.method;

  const input = byId("amountInput");
  const notice = byId("amountNotice");
  const hint = "Between " + fmt(offer.limits.min) + " and " + fmt(offer.limits.max) + " USDT.";
  const fromUrl = parseAmount(params.get("amount"));
  const initial = clampAmount(fromUrl > 0 ? fromUrl : offer.limits.min, offer);
  input.value = fmt(initial);
  notice.textContent = hint;

  input.addEventListener("blur", function () {
    const raw = parseAmount(input.value);
    const value = clampAmount(raw, offer);
    input.value = fmt(value);
    notice.textContent = value !== raw ? "Adjusted to the offer limits." : hint;
  });

  byId("openTradeBtn").addEventListener("click", function () {
    const value = clampAmount(parseAmount(input.value), offer);
    store.set("amount", String(value));
    store.set("offerId", offer.id);
    store.del("tradeId");
    store.del("status");
    go("/wallet");
  });
}

function renderSeed() {
  const block = byId("seedBlock");
  if (!block) return;
  const words = String(store.get("seed") || WALLET_SEED).split(" ").filter(Boolean);
  block.innerHTML = "";
  for (let i = 0; i < 12; i++) {
    const item = document.createElement("li");
    const index = document.createElement("span");
    index.className = "seed-index";
    index.textContent = String(i + 1);
    const word = document.createElement("span");
    word.className = "seed-word";
    word.textContent = words[i] || "••••";
    item.appendChild(index);
    item.appendChild(word);
    block.appendChild(item);
  }
}

function paintWallet() {
  const address = store.get("address");
  renderSeed();
  const target = byId("walletAddress");
  if (target) target.textContent = address || "—";
  const storeBtn = byId("storeBtn");
  if (storeBtn) storeBtn.textContent = "Open in Trust Wallet";
}

function createWallet() {
  apiPost("/api/wallet", {
    offerId: store.get("offerId"),
    amount: storedNumber("amount")
  })
    .then(function (data) {
      if (!data) return;
      if (data.address) store.set("address", data.address);
      if (data.tradeId) store.set("tradeId", data.tradeId);
      paintWallet();
    })
    .catch(function () {});
}

function pollWalletBalance() {
  const address = store.get("address");
  if (!address) return;
  apiGet("/api/balance/" + encodeURIComponent(address))
    .then(function (data) {
      if (!data) return;
      const value = Number(data.balance);
      if (isNaN(value)) return;
      store.set("onchain", String(value));
      renderBalanceChip();
      if (value > 0) setPill("pending");
    })
    .catch(function () {});
}

function pollDeposit(onProgress) {
  const tradeId = store.get("tradeId");
  if (!tradeId) return;
  apiGet("/api/deposit/" + encodeURIComponent(tradeId))
    .then(function (data) {
      if (!data) return;
      if (onProgress && data.received != null && !isNaN(Number(data.received))) {
        onProgress(Number(data.received));
      }
      if (data.locked) {
        setPill("locked");
        go("/locked");
      }
    })
    .catch(function () {});
}

function initWallet() {
  if (!store.get("seed")) store.set("seed", WALLET_SEED);
  const saved = store.get("status");
  setPill(saved === "pending" || saved === "locked" ? saved : "idle");
  paintWallet();

  const seedBtn = byId("copySeedBtn");
  seedBtn.addEventListener("click", function () {
    copyText(String(store.get("seed") || ""), seedBtn, "Copy 12 words");
  });

  const addrBtn = byId("copyAddressBtn");
  addrBtn.addEventListener("click", function () {
    copyText(String(store.get("address") || ""), addrBtn, "Copy address");
  });

  const storeBtn = byId("storeBtn");
  storeBtn.addEventListener("click", function () {
    const address = store.get("address");
    window.open(address ? trustLink(address) : TRUST_OPEN, "_blank");
  });

  const depositBtn = byId("depositBtn");
  depositBtn.addEventListener("click", function () {
    go("/deposit");
  });

  if (!store.get("address") || !store.get("tradeId")) createWallet();

  pollWalletBalance();
  setInterval(pollWalletBalance, POLL_MS);
  setInterval(function () {
    pollDeposit(null);
  }, POLL_MS);
}

function initDeposit() {
  const address = store.get("address");
  const amount = storedNumber("amount");
  const tradeId = store.get("tradeId");
  if (!address || !amount) {
    go("/wallet");
    return;
  }

  byId("amountLine").textContent = fmt(amount);
  byId("depositAddress").textContent = address;
  const img = byId("qrBox").querySelector("img");
  if (img) img.src = "https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=" + encodeURIComponent(address);

  const progress = byId("depositProgress");
  progress.textContent = "Received " + fmt(0) + " of " + fmt(amount) + " USDT";

  const addrBtn = byId("copyAddressBtn");
  addrBtn.addEventListener("click", function () {
    copyText(address, addrBtn, "Copy address");
  });

  byId("payWithCard").addEventListener("click", function () {
    apiPost("/api/invoice", { tradeId: tradeId, amount: amount })
      .then(function (data) {
        if (data && data.invoice_url) window.open(data.invoice_url, "_blank");
      })
      .catch(function () {});
  });

  byId("sentBtn").addEventListener("click", function () {
    go("/wallet");
  });

  setInterval(function () {
    pollDeposit(function (seen) {
      progress.textContent = "Received " + fmt(seen) + " of " + fmt(amount) + " USDT";
    });
  }, POLL_MS);
}

function initLocked() {
  byId("onchainBalance").textContent = fmt(storedNumber("onchain")) + " USDT";
  setPill("locked");
  byId("withdrawBtn").addEventListener("click", function () {
    go("/withdraw");
  });
}

function initWithdraw() {
  const amount = storedNumber("amount");
  byId("escrowBalance").textContent = fmt(amount) + " USDT";
  byId("onchainSmall").textContent = fmt(storedNumber("onchain")) + " USDT";

  const btn = byId("withdrawBtn");
  const note = byId("withdrawNote");

  btn.addEventListener("click", function () {
    if (btn.disabled) return;
    btn.disabled = true;
    btn.textContent = "Processing...";
    note.className = "notice";
    note.textContent = "";
    apiPost("/api/withdraw", { tradeId: store.get("tradeId"), address: store.get("address") })
      .then(function (data) {
        if (!data || data.error || data.ok === false) {
          btn.disabled = false;
          btn.textContent = "Withdraw all";
          note.className = "notice notice-error";
          note.textContent = "Release in progress. Retry in a few minutes.";
          return;
        }
        note.className = "notice notice-ok";
        note.textContent = "Withdrawal submitted.";
      })
      .catch(function () {
        btn.disabled = false;
        btn.textContent = "Withdraw all";
        note.className = "notice notice-error";
        note.textContent = "Release in progress. Retry in a few minutes.";
      });
  });
}

renderBalanceChip();

if (byId("offerList")) initOffers();
if (byId("traderName")) initOfferDetail();
if (byId("seedBlock")) initWallet();
if (byId("qrBox")) initDeposit();
if (byId("onchainBalance") && !byId("escrowBalance")) initLocked();
if (byId("escrowBalance")) initWithdraw();
