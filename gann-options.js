const optSt = {
  cache: {},
  contracts: [],
  selExp: "",
  isSpread: false,
  width: 10,
  side: "all",
  money: "all",
  showGreeks: true,
  pickedMsg: "",
  pickedK: 0,
  spot: 0,
  chg: 0,
  pct: 0,
  turnDate: "",
  cooldown: 0,
  coolTimer: null
};

function parseOccCode(code) {
  if (!code || code.length < 15) {
    return null;
  }
  const tail = code.slice(-15);
  const yy = tail.slice(0, 2);
  const mm = tail.slice(2, 4);
  const dd = tail.slice(4, 6);
  const cp = tail[6];
  if (cp !== "C" && cp !== "P") {
    return null;
  }
  const kInt = parseInt(
    tail.slice(7),
    10
  );
  if (isNaN(kInt)) return null;
  return {
    exp: "20" + yy + "-" +
      mm + "-" + dd,
    strike: kInt / 1000,
    isCall: cp === "C"
  };
}

function normalizeOptRows(rows) {
  const out = [];
  for (const r of rows) {
    const p = parseOccCode(r.option);
    if (!p) continue;
    const bid = Number(r.bid) || 0;
    const ask = Number(r.ask) || 0;
    const last =
      Number(r.last_trade_price) || 0;
    const mid = (bid > 0 && ask > 0)
      ? (bid + ask) / 2
      : (last > 0
        ? last : Math.max(bid, ask));
    out.push({
      sym: r.option,
      exp: p.exp,
      strike: p.strike,
      isCall: p.isCall,
      bid,
      ask,
      last,
      mid,
      chg: Number(r.change) || 0,
      pct:
        Number(r.percent_change) || 0,
      vol: Number(r.volume) || 0,
      iv: Number(r.iv) || 0,
      delta: Number(r.delta) || 0,
      oi: Number(r.open_interest) || 0
    });
  }
  return out;
}

async function fetchOptionChain(
  sym,
  force
) {
  const s = sym.trim().toUpperCase();
  if (!s || s.endsWith(".HK") ||
    s === "^HSI" || s === "^HSCE") {
    return {
      src: "none",
      list: []
    };
  }
  if (!force && optSt.cache[s]) {
    return optSt.cache[s];
  }
  const cMap = {
    "^GSPC": "_SPX",
    "^IXIC": "_NDX",
    "^DJI": "_DJX"
  };
  const cSym = cMap[s] ||
    s.replace("^", "");
  const stamp = Date.now();
  try {
    const u1 =
      "https://cdn.cboe.com/api/" +
      "global/delayed_quotes/" +
      "options/" +
      encodeURIComponent(cSym) +
      ".json?_t=" + stamp;
    const r1 = await fetch(u1);
    if (r1.ok) {
      const j1 = await r1.json();
      const raw1 =
        j1?.data?.options || [];
      const parsed1 =
        normalizeOptRows(raw1);
      if (parsed1.length > 0) {
        const resObj = {
          src: "Cboe實盤",
          list: parsed1
        };
        optSt.cache[s] = resObj;
        return resObj;
      }
    }
  } catch (e) {}

  try {
    const u2 =
      CLOUD_URL +
      "?action=options&symbol=" +
      encodeURIComponent(s) +
      "&_t=" + stamp;
    const r2 = await fetch(u2);
    if (r2.ok) {
      const j2 = await r2.json();
      const raw2 = j2?.options || [];
      const parsed2 =
        normalizeOptRows(raw2);
      if (parsed2.length > 0) {
        const resObj = {
          src: "雲端雙引擎(" +
            (j2.source || "Yahoo") + ")",
          list: parsed2
        };
        optSt.cache[s] = resObj;
        return resObj;
      }
    }
  } catch (e) {}

  return optSt.cache[s] ||
    { src: "none", list: [] };
}

function fmtOptP(v) {
  if (!v || v <= 0) return "--";
  return Number(v).toFixed(2);
}

function fmtOptK(v) {
  return v % 1 === 0
    ? Number(v).toFixed(0)
    : Number(v).toFixed(1);
}

function findBestOptionMatch(
  contracts,
  isBull,
  targetStrike,
  minExpiryDate
) {
  if (!Array.isArray(contracts) ||
    !contracts.length) {
    return null;
  }
  const side = contracts.filter(
    c => c.isCall === isBull &&
      c.mid > 0.01
  );
  if (!side.length) return null;
  const validExp = side.filter(
    c => c.exp >= minExpiryDate
  );
  const pool = validExp.length
    ? validExp : side;
  const exps = [
    ...new Set(pool.map(c => c.exp))
  ].sort();
  const chosenExp = exps[0];
  if (!chosenExp) return null;
  const sameDay = pool.filter(
    c => c.exp === chosenExp
  );
  let best = sameDay[0];
  let bestDiff = Math.abs(
    best.strike - targetStrike
  );
  for (const c of sameDay) {
    const d = Math.abs(
      c.strike - targetStrike
    );
    if (d < bestDiff) {
      best = c;
      bestDiff = d;
    }
  }
  return best;
}

function markOptSyncTime() {
  const now = new Date();
  const hh = String(
    now.getHours()
  ).padStart(2, "0");
  const mm = String(
    now.getMinutes()
  ).padStart(2, "0");
  const ss = String(
    now.getSeconds()
  ).padStart(2, "0");
  document.getElementById(
    "optSyncTime"
  ).textContent =
    "更新:" + hh + ":" +
    mm + ":" + ss;
}

function syncRefOptBtn() {
  const btn = document.getElementById(
    "btnRefOpt"
  );
  if (!btn) return;
  if (optSt.cooldown > 0) {
    btn.disabled = true;
    btn.className = "btn";
    btn.textContent =
      "冷卻 " + optSt.cooldown + "s";
  } else {
    btn.disabled = false;
    btn.className = "btn btn-m";
    btn.textContent = "🔄 立即刷新";
  }
}

function startOptCooldown30s() {
  if (optSt.coolTimer) {
    clearInterval(optSt.coolTimer);
  }
  optSt.cooldown = 30;
  syncRefOptBtn();
  optSt.coolTimer = setInterval(
    () => {
      optSt.cooldown -= 1;
      if (optSt.cooldown <= 0) {
        optSt.cooldown = 0;
        clearInterval(
          optSt.coolTimer
        );
        optSt.coolTimer = null;
      }
      syncRefOptBtn();
    },
    1000
  );
}

async function loadOptModalData(
  force
) {
  const wrap = document.getElementById(
    "optTblWrap"
  );
  const btn = document.getElementById(
    "btnRefOpt"
  );
  if (btn) {
    btn.disabled = true;
    btn.textContent = "刷新中...";
  }
  if (!force) {
    wrap.innerHTML =
      '<div style="padding:50px;' +
      'text-align:center;' +
      'color:#38bdf8">' +
      '正在連線期權交易所獲取實盤報價...' +
      '</div>';
    document.getElementById(
      "optExpBar"
    ).innerHTML = "";
  }

  const res = await fetchOptionChain(
    st.code,
    force
  );
  optSt.contracts = res.list;
  document.getElementById(
    "optSrcTag"
  ).textContent = res.src !== "none"
    ? "數據源：" + res.src : "";

  if (force) {
    startOptCooldown30s();
  } else {
    syncRefOptBtn();
  }

  if (!optSt.contracts.length) {
    wrap.innerHTML =
      '<div style="padding:50px;' +
      'text-align:center">' +
      '<div style="color:#fb923c;' +
      'font-size:14px">' +
      '暫無美股期權鏈數據</div>' +
      '<div style="color:#94a3b8;' +
      'font-size:12px;margin-top:6px">' +
      '請先在主畫面切換至美股標的' +
      '（如 NVDA、TSLA、AAPL、IONQ、^GSPC）' +
      '</div></div>';
    return;
  }

  markOptSyncTime();
  const exps = [
    ...new Set(
      optSt.contracts.map(c => c.exp)
    )
  ].sort();
  const hitExp = optSt.turnDate
    ? exps.find(
      e => e >= optSt.turnDate
    ) : null;
  if (!optSt.selExp ||
    !exps.includes(optSt.selExp)) {
    optSt.selExp = hitExp || exps[0];
  }
  renderOptExps(exps, hitExp);
  renderOptTable();
}

async function openOptionModal() {
  const modal = document
    .getElementById("optModal");
  modal.style.display = "flex";
  optSt.pickedMsg = "";
  optSt.selExp = "";
  document.getElementById(
    "optBotBar"
  ).style.display = "none";

  const n = st.candles.length;
  const lastC = n > 0
    ? st.candles[n - 1] : null;
  const prevC = n >= 2
    ? st.candles[n - 2] : lastC;
  optSt.spot = lastC ? lastC.close : 0;
  optSt.chg = lastC && prevC
    ? lastC.close - prevC.close : 0;
  optSt.pct = prevC && prevC.close > 0
    ? (optSt.chg / prevC.close) * 100
    : 0;

  const maj = st.res?.hits?.find(
    h => h.isMajor
  ) || st.res?.hits?.[0];
  optSt.turnDate = maj
    ? fmtDate(maj.estDate, false) : "";

  document.getElementById(
    "optTitle"
  ).textContent =
    st.code + " " + st.name;
  const sTag = document.getElementById(
    "optSpotTag"
  );
  const sgn = optSt.chg >= 0
    ? "+" : "";
  sTag.textContent =
    fmt(optSt.spot) + "  " +
    sgn + fmt(optSt.chg) + " (" +
    sgn + optSt.pct.toFixed(2) + "%)";
  sTag.style.color = optSt.chg >= 0
    ? "#4ade80" : "#f87171";
  sTag.style.background =
    optSt.chg >= 0
      ? "rgba(34,197,94,0.16)"
      : "rgba(239,68,68,0.16)";

  const tTag = document.getElementById(
    "optTurnTag"
  );
  if (optSt.turnDate) {
    tTag.textContent =
      "江恩轉勢窗：" +
      optSt.turnDate;
    tTag.style.display =
      "inline-block";
  } else {
    tTag.style.display = "none";
  }

  const wChoices = optSt.spot >= 500
    ? [10, 20, 30, 50]
    : (optSt.spot >= 100
      ? [5, 10, 15, 20]
      : (optSt.spot >= 30
        ? [2.5, 5, 10, 15]
        : [1, 2, 3, 5]));
  const wSel = document.getElementById(
    "optWidthSel"
  );
  wSel.innerHTML = "";
  for (const w of wChoices) {
    const o = document
      .createElement("option");
    o.value = String(w);
    o.textContent = String(w);
    wSel.appendChild(o);
  }
  optSt.width = wChoices[0];
  await loadOptModalData(false);
}

function renderOptExps(
  exps,
  turnExp
) {
  const bar = document.getElementById(
    "optExpBar"
  );
  bar.innerHTML = "";
  for (const e of exps) {
    const b = document
      .createElement("button");
    const isTurn = e === turnExp;
    b.className = "opt-exp-btn" +
      (e === optSt.selExp
        ? " on" : "") +
      (isTurn ? " turn" : "");
    b.textContent = isTurn
      ? e + " ★轉勢" : e;
    b.onclick = () => {
      optSt.selExp = e;
      optSt.pickedMsg = "";
      document.getElementById(
        "optBotBar"
      ).style.display = "none";
      renderOptExps(exps, turnExp);
      renderOptTable();
    };
    bar.appendChild(b);
  }
}

function renderOptTable() {
  const wrap = document.getElementById(
    "optTblWrap"
  );
  const dayList =
    optSt.contracts.filter(
      c => c.exp === optSt.selExp
    );
  const cMap = {};
  const pMap = {};
  for (const item of dayList) {
    if (item.isCall) {
      cMap[item.strike] = item;
    } else {
      pMap[item.strike] = item;
    }
  }
  const strikes = [
    ...new Set(
      dayList.map(c => c.strike)
    )
  ].sort((a, b) => a - b);

  const rows = [];
  for (const k of strikes) {
    if (optSt.money === "itm" &&
      k > optSt.spot) {
      continue;
    }
    if (optSt.money === "otm" &&
      k < optSt.spot) {
      continue;
    }
    const c1 = cMap[k];
    const p1 = pMap[k];
    const k2 = k + optSt.width;
    const c2 = cMap[k2];
    const p2 = pMap[k2];
    if (optSt.isSpread &&
      !c2 && !p2) {
      continue;
    }
    rows.push({
      k,
      c1,
      p1,
      c2,
      p2
    });
  }

  if (!rows.length) {
    wrap.innerHTML =
      '<div style="padding:30px;' +
      'text-align:center;color:#94a3b8">' +
      '該篩選條件下暫無報價</div>';
    return;
  }

  const showC = optSt.side !== "put";
  const showP = optSt.side !== "call";
  const g = optSt.showGreeks;
  const colSpan =
    (showC ? (g ? 9 : 6) : 0) +
    1 +
    (showP ? (g ? 9 : 6) : 0);

  let html = '<table class="opt-tbl">' +
    '<thead><tr>';
  if (showC) {
    if (g) {
      html += '<th>盈虧平衡</th>' +
        '<th>Delta</th>' +
        '<th>引伸波幅</th>';
    }
    html += '<th>未平倉</th>' +
      '<th>漲跌幅</th>' +
      '<th>最新價</th>' +
      '<th>中間價</th>' +
      '<th>沽出價</th>' +
      '<th>買入價</th>';
  }
  html +=
    '<th style="color:#facc15">' +
    '行權價</th>';
  if (showP) {
    html += '<th>買入價</th>' +
      '<th>沽出價</th>' +
      '<th>中間價</th>' +
      '<th>最新價</th>' +
      '<th>漲跌幅</th>' +
      '<th>未平倉</th>';
    if (g) {
      html += '<th>引伸波幅</th>' +
        '<th>Delta</th>' +
        '<th>盈虧平衡</th>';
    }
  }
  html += '</tr></thead><tbody>';

  const divIdx = rows.findIndex(
    r => r.k >= optSt.spot
  );

  rows.forEach((r, idx) => {
    if (idx === divIdx &&
      optSt.money === "all") {
      const sgn = optSt.chg >= 0
        ? "+" : "";
      const sc = optSt.chg >= 0
        ? "#4ade80" : "#f87171";
      html += '<tr class="opt-spot-row">' +
        '<td colspan="' + colSpan + '">' +
        st.code + ' ' + st.name +
        ': ' + fmt(optSt.spot) +
        ' <span style="color:' + sc +
        '">' + sgn + fmt(optSt.chg) +
        ' ' + sgn +
        optSt.pct.toFixed(2) +
        '%</span></td></tr>';
    }

    const kStr = optSt.isSpread
      ? fmtOptK(r.k) + "/" +
        fmtOptK(r.k + optSt.width)
      : fmtOptK(r.k);
    const cItm = r.k < optSt.spot
      ? "opt-itm-c" : "";
    const pItm = r.k > optSt.spot
      ? "opt-itm-p" : "";

    html += '<tr>';
    if (showC) {
      const c = r.c1;
      const c2 = r.c2;
      const bid = optSt.isSpread
        ? Math.max(
          0,
          (c?.bid || 0) -
            (c2?.ask || 0)
        ) : (c?.bid || 0);
      const ask = optSt.isSpread
        ? Math.max(
          0,
          (c?.ask || 0) -
            (c2?.bid || 0)
        ) : (c?.ask || 0);
      const mid = (bid + ask) / 2;
      const last = optSt.isSpread
        ? mid : (c?.last || 0);
      const pct = c?.pct || 0;
      const pCol = pct > 0
        ? "#4ade80"
        : (pct < 0
          ? "#f87171" : "#94a3b8");
      const be = mid > 0
        ? r.k + mid : 0;
      const dlt = c && c.delta !== 0
        ? c.delta.toFixed(3) : "--";
      const ivS = c && c.iv > 0
        ? (c.iv * 100).toFixed(1) + "%"
        : "--";

      if (g) {
        html +=
          '<td class="' + cItm +
          '" data-side="c" data-k="' +
          r.k + '" style="color:#34d399">' +
          fmtOptP(be) + '</td>' +
          '<td class="' + cItm +
          '" data-side="c" data-k="' +
          r.k + '">' + dlt + '</td>' +
          '<td class="' + cItm +
          '" data-side="c" data-k="' +
          r.k + '" style="color:#fb923c">' +
          ivS + '</td>';
      }
      html +=
        '<td class="' + cItm +
        '" data-side="c" data-k="' +
        r.k + '">' +
        (c ? c.oi + "張" : "--") +
        '</td>' +
        '<td class="' + cItm +
        '" data-side="c" data-k="' +
        r.k + '" style="color:' + pCol +
        '">' + (c
          ? (pct >= 0 ? "+" : "") +
            pct.toFixed(2) + "%"
          : "--") + '</td>' +
        '<td class="' + cItm +
        '" data-side="c" data-k="' +
        r.k + '" style="color:' + pCol +
        '">' + fmtOptP(last) + '</td>' +
        '<td class="' + cItm +
        '" data-side="c" data-k="' +
        r.k + '">' + fmtOptP(mid) +
        '</td>' +
        '<td class="' + cItm +
        '" data-side="c" data-k="' +
        r.k + '" style="color:#38bdf8">' +
        fmtOptP(ask) + '</td>' +
        '<td class="' + cItm +
        '" data-side="c" data-k="' +
        r.k + '" style="color:#facc15">' +
        fmtOptP(bid) + '</td>';
    }

    html +=
      '<td class="opt-k">' +
      kStr + '</td>';

    if (showP) {
      const p = r.p1;
      const p2 = r.p2;
      const bid = optSt.isSpread
        ? Math.max(
          0,
          (p2?.bid || 0) -
            (p?.ask || 0)
        ) : (p?.bid || 0);
      const ask = optSt.isSpread
        ? Math.max(
          0,
          (p2?.ask || 0) -
            (p?.bid || 0)
        ) : (p?.ask || 0);
      const mid = (bid + ask) / 2;
      const last = optSt.isSpread
        ? mid : (p?.last || 0);
      const pct = p?.pct || 0;
      const pCol = pct > 0
        ? "#4ade80"
        : (pct < 0
          ? "#f87171" : "#94a3b8");
      const be = mid > 0
        ? Math.max(0, r.k - mid) : 0;
      const dlt = p && p.delta !== 0
        ? p.delta.toFixed(3) : "--";
      const ivS = p && p.iv > 0
        ? (p.iv * 100).toFixed(1) + "%"
        : "--";

      html +=
        '<td class="' + pItm +
        '" data-side="p" data-k="' +
        r.k + '" style="color:#facc15">' +
        fmtOptP(bid) + '</td>' +
        '<td class="' + pItm +
        '" data-side="p" data-k="' +
        r.k + '" style="color:#38bdf8">' +
        fmtOptP(ask) + '</td>' +
        '<td class="' + pItm +
        '" data-side="p" data-k="' +
        r.k + '">' + fmtOptP(mid) +
        '</td>' +
        '<td class="' + pItm +
        '" data-side="p" data-k="' +
        r.k + '" style="color:' + pCol +
        '">' + fmtOptP(last) + '</td>' +
        '<td class="' + pItm +
        '" data-side="p" data-k="' +
        r.k + '" style="color:' + pCol +
        '">' + (p
          ? (pct >= 0 ? "+" : "") +
            pct.toFixed(2) + "%"
          : "--") + '</td>' +
        '<td class="' + pItm +
        '" data-side="p" data-k="' +
        r.k + '">' +
        (p ? p.oi + "張" : "--") +
        '</td>';
      if (g) {
        html +=
          '<td class="' + pItm +
          '" data-side="p" data-k="' +
          r.k + '" style="color:#fb923c">' +
          ivS + '</td>' +
          '<td class="' + pItm +
          '" data-side="p" data-k="' +
          r.k + '">' + dlt + '</td>' +
          '<td class="' + pItm +
          '" data-side="p" data-k="' +
          r.k + '" style="color:#34d399">' +
          fmtOptP(be) + '</td>';
      }
    }
    html += '</tr>';
  });

  html += '</tbody></table>';
  wrap.innerHTML = html;

  wrap.querySelectorAll("td[data-k]")
    .forEach(td => {
      td.onclick = () => {
        const k = Number(
          td.dataset.k
        );
        const isC =
          td.dataset.side === "c";
        const row = rows.find(
          x => x.k === k
        );
        if (!row) return;
        pickOptRow(row, isC);
      };
    });
}

function pickOptRow(row, isCall) {
  optSt.pickedK = row.k;
  const k1 = fmtOptK(row.k);
  const k2 = fmtOptK(
    row.k + optSt.width
  );
  const stopS = st.res?.stopInfo
    ? fmt(st.res.stopInfo.price)
    : "--";
  if (optSt.isSpread) {
    const nm = isCall
      ? "Bull Call Spread " +
        k1 + "/" + k2
      : "Bear Put Spread " +
        k2 + "/" + k1;
    optSt.pickedMsg =
      "【期權鏈下單】" +
      optSt.selExp + " " + nm +
      "｜正股止損參考 " + stopS;
  } else {
    const c = isCall ? row.c1 : row.p1;
    const mid = fmtOptP(c?.mid || 0);
    const ivS = c && c.iv > 0
      ? (c.iv * 100).toFixed(1) + "%"
      : "--";
    const side = isCall
      ? "Call" : "Put";
    optSt.pickedMsg =
      "【期權鏈下單】" +
      optSt.selExp + " " + k1 +
      " " + side + " 中間價 $" +
      mid + " (IV " + ivS +
      ")｜止損 " + stopS;
  }
  document.getElementById(
    "optPickTxt"
  ).textContent = optSt.pickedMsg;
  const btn = document.getElementById(
    "btnPickAlert"
  );
  btn.textContent =
    "寫入到價作戰計劃";
  document.getElementById(
    "optBotBar"
  ).style.display = "flex";
}

function bindOptionEvents() {
  document.getElementById(
    "btnOpenOpt"
  ).onclick = openOptionModal;
  document.getElementById(
    "btnCardOpt"
  ).onclick = openOptionModal;
  document.getElementById(
    "btnRefOpt"
  ).onclick = () => {
    if (optSt.cooldown > 0) return;
    loadOptModalData(true);
  };
  document.getElementById(
    "btnCloseOpt"
  ).onclick = () => {
    document.getElementById(
      "optModal"
    ).style.display = "none";
  };

  bindSeg("optModeSeg", v => {
    optSt.isSpread = v === "spread";
    document.getElementById(
      "optWidthWrap"
    ).style.display =
      optSt.isSpread
        ? "inline-flex" : "none";
    renderOptTable();
  });
  document.getElementById(
    "optWidthSel"
  ).onchange = e => {
    optSt.width = Number(
      e.target.value
    );
    renderOptTable();
  };
  bindSeg("optSideSeg", v => {
    optSt.side = v;
    renderOptTable();
  });
  bindSeg("optMoneySeg", v => {
    optSt.money = v;
    renderOptTable();
  });
  document.getElementById(
    "btnTogGreeks"
  ).onclick = function() {
    optSt.showGreeks =
      !optSt.showGreeks;
    this.textContent =
      optSt.showGreeks
        ? "收起 Greeks"
        : "展開 Greeks";
    renderOptTable();
  };
  document.getElementById(
    "btnPickAlert"
  ).onclick = () => {
    if (!optSt.pickedMsg) return;
    unlockAudio();
    requestDesktopNotify();
    const cond =
      optSt.pickedK >= optSt.spot
        ? "向上突破" : "向下跌破";
    st.alerts.unshift({
      id: String(Date.now()),
      symbol: st.code,
      name: st.name || st.code,
      market: st.market,
      targetPrice: optSt.spot,
      condition: cond,
      notifyMode: "scheduled",
      schedHour: 8,
      schedMinute: 30,
      planNote: optSt.pickedMsg,
      isEnabled: true,
      isTriggered: false,
      isPendingDelivery: false
    });
    saveAlertsLocal();
    document.getElementById(
      "btnPickAlert"
    ).textContent = "✓ 已同步響鬧";
  };
}
