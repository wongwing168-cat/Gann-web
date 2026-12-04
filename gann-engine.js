const CATALOG = [
  {
    s: "^HSI",
    n: "恒生指數",
    ex: "HKEX",
    tp: "指數",
    m: "hk",
    otc: false
  },
  {
    s: "^HSCE",
    n: "國企指數",
    ex: "HKEX",
    tp: "指數",
    m: "hk",
    otc: false
  },
  {
    s: "0700.HK",
    n: "騰訊控股",
    ex: "HKEX",
    tp: "股票",
    m: "hk",
    otc: false
  },
  {
    s: "9988.HK",
    n: "阿里巴巴-W",
    ex: "HKEX",
    tp: "股票",
    m: "hk",
    otc: false
  },
  {
    s: "0005.HK",
    n: "匯豐控股",
    ex: "HKEX",
    tp: "股票",
    m: "hk",
    otc: false
  },
  {
    s: "0388.HK",
    n: "香港交易所",
    ex: "HKEX",
    tp: "股票",
    m: "hk",
    otc: false
  },
  {
    s: "1299.HK",
    n: "友邦保險",
    ex: "HKEX",
    tp: "股票",
    m: "hk",
    otc: false
  },
  {
    s: "3690.HK",
    n: "美團-W",
    ex: "HKEX",
    tp: "股票",
    m: "hk",
    otc: false
  },
  {
    s: "1810.HK",
    n: "小米集團-W",
    ex: "HKEX",
    tp: "股票",
    m: "hk",
    otc: false
  },
  {
    s: "^IXIC",
    n: "納斯達克指數",
    ex: "NASDAQ",
    tp: "指數",
    m: "us",
    otc: false
  },
  {
    s: "^GSPC",
    n: "標普500指數",
    ex: "NYSE",
    tp: "指數",
    m: "us",
    otc: false
  },
  {
    s: "^DJI",
    n: "道瓊斯指數",
    ex: "NYSE",
    tp: "指數",
    m: "us",
    otc: false
  },
  {
    s: "AAPL",
    n: "蘋果公司 Apple",
    ex: "NASDAQ",
    tp: "股票",
    m: "us",
    otc: false
  },
  {
    s: "IONQ",
    n: "IonQ Inc.",
    ex: "NYSE",
    tp: "股票",
    m: "us",
    otc: false
  },
  {
    s: "NVDA",
    n: "輝達 NVIDIA",
    ex: "NASDAQ",
    tp: "股票",
    m: "us",
    otc: false
  },
  {
    s: "NVDL",
    n: "2倍做多輝達",
    ex: "NASDAQ",
    tp: "ETF",
    m: "us",
    otc: false
  },
  {
    s: "TSLA",
    n: "特斯拉 Tesla",
    ex: "NASDAQ",
    tp: "股票",
    m: "us",
    otc: false
  },
  {
    s: "TSLL",
    n: "2倍做多特斯拉",
    ex: "NASDAQ",
    tp: "ETF",
    m: "us",
    otc: false
  },
  {
    s: "GOOGL",
    n: "谷歌 Alphabet A",
    ex: "NASDAQ",
    tp: "股票",
    m: "us",
    otc: false
  },
  {
    s: "BRK-B",
    n: "波克夏 B類股",
    ex: "NYSE",
    tp: "股票",
    m: "us",
    otc: false
  },
  {
    s: "MSFT",
    n: "微軟 Microsoft",
    ex: "NASDAQ",
    tp: "股票",
    m: "us",
    otc: false
  },
  {
    s: "AMZN",
    n: "亞馬遜 Amazon",
    ex: "NASDAQ",
    tp: "股票",
    m: "us",
    otc: false
  },
  {
    s: "META",
    n: "Meta Platforms",
    ex: "NASDAQ",
    tp: "股票",
    m: "us",
    otc: false
  },
  {
    s: "BABA",
    n: "阿里巴巴美股",
    ex: "NYSE",
    tp: "股票",
    m: "us",
    otc: false
  },
  {
    s: "SPY",
    n: "標普500ETF",
    ex: "ARCA",
    tp: "ETF",
    m: "us",
    otc: false
  },
  {
    s: "QQQ",
    n: "納斯達克100ETF",
    ex: "NASDAQ",
    tp: "ETF",
    m: "us",
    otc: false
  }
];

const NAMES = {};
for (const c of CATALOG) {
  NAMES[c.s] = c.n;
}

const API_BASE =
  window.location.hostname
    .includes("github.io")
    ? "https://gann-web.vercel.app"
    : "";
const CLOUD_URL =
  API_BASE + "/api/yahoo";

const PREF_KEY = "gann_web_prefs_v4";
const SAVED_KEY = "gann_saved_v1";
const ALERT_KEY = "gann_web_alerts_v1";
const BARK_KEY = "gann_web_bark_v1";
const TONE_KEY = "gann_web_tone_v1";
const offCv =
  document.createElement("canvas");

const st = {
  market: "hk",
  code: "^HSI",
  name: "恒生指數",
  style: "candle",
  interval: "1wk",
  horizon: 60,
  dir: "auto",
  timeMode: "trading",
  candles: [],
  dailyCandles: [],
  res: null,
  customAnc: null,
  volMult: 1.0,
  showSwing: true,
  showGrid: true,
  showFib: false,
  showHarm: true,
  selBar: null,
  customCrossP: null,
  histBars: 120,
  panOff: 0,
  moveLine: true,
  ptrPt: null,
  reqId: 0,
  pillBox: null,
  acTimer: null,
  saved: [],
  alerts: [],
  editingAlertId: null,
  barkKey: "",
  ringTone: "alarm",
  ringTimer: null,
  audioCtx: null,
  bgWorker: null,
  dataSource: "auto"
};

function isIntraIv(iv) {
  return iv === "15m" ||
    iv === "30m" ||
    iv === "60m";
}

function ivTitle(iv) {
  if (iv === "15m") return "15分";
  if (iv === "30m") return "30分";
  if (iv === "60m") return "1時";
  if (iv === "1d") return "日線";
  if (iv === "1wk") return "週線";
  return "月線";
}

function unitNameOf(iv, tm) {
  if (iv === "15m") return "期(15m)";
  if (iv === "30m") return "期(30m)";
  if (iv === "60m") return "小時";
  if (iv === "1mo") return "月";
  if (iv === "1wk") return "週";
  return tm === "calendar"
    ? "自然日" : "日";
}

function barMinsOf(iv) {
  if (iv === "15m") return 15;
  if (iv === "30m") return 30;
  if (iv === "60m") return 60;
  return 1440;
}

function barTimeDelta(
  candles,
  fromIdx,
  toIdx,
  iv,
  tm
) {
  if (isIntraIv(iv) ||
    tm === "trading") {
    return toIdx - fromIdx;
  }
  const d1 = dateForIndex(
    candles,
    fromIdx,
    iv
  );
  const d2 = dateForIndex(
    candles,
    toIdx,
    iv
  );
  const calDays =
    (d2.getTime() - d1.getTime()) /
    86400000;
  if (iv === "1d") return calDays;
  if (iv === "1wk") {
    return calDays / 7.0;
  }
  return calDays / 30.4375;
}

function dateForIndex(
  candles,
  idx,
  iv
) {
  if (!candles.length) {
    return new Date();
  }
  const lastI = candles.length - 1;
  if (idx >= 0 && idx <= lastI) {
    return candles[idx].date;
  }
  const diff = idx - lastI;
  if (isIntraIv(iv)) {
    const mins = barMinsOf(iv);
    let cur = new Date(
      candles[lastI].date.getTime()
    );
    let left = Math.abs(diff);
    const dir = diff >= 0 ? 1 : -1;
    while (left > 0) {
      cur = new Date(
        cur.getTime() +
        dir * mins * 60000
      );
      const wd = cur.getDay();
      if (wd === 0 || wd === 6) {
        continue;
      }
      left -= 1;
    }
    return cur;
  }
  const step = iv === "1mo"
    ? 30.44
    : (iv === "1wk" ? 7.0 : 1.45);
  return addDays(
    candles[lastI].date,
    diff * step
  );
}

function fmt(v) {
  return Number(v).toFixed(2);
}

function fmtDate(d, withTime) {
  const y = d.getFullYear();
  const m = String(
    d.getMonth() + 1
  ).padStart(2, "0");
  const day = String(
    d.getDate()
  ).padStart(2, "0");
  if (!withTime) {
    return y + "-" + m + "-" + day;
  }
  const hh = String(
    d.getHours()
  ).padStart(2, "0");
  const mm = String(
    d.getMinutes()
  ).padStart(2, "0");
  return m + "-" + day +
    " " + hh + ":" + mm;
}

function addDays(d, days) {
  return new Date(
    d.getTime() + days * 86400000
  );
}

function strikeStepOf(sym, price) {
  const s = sym.toUpperCase();
  if (s === "^HSI" || s === "^HSCE") {
    return 200;
  }
  if (s === "^IXIC") return 100;
  if (s === "^GSPC") return 25;
  if (s.endsWith(".HK")) {
    if (price >= 500) return 10;
    if (price >= 200) return 5;
    if (price >= 100) return 2;
    if (price >= 20) return 0.5;
    return 0.2;
  }
  if (price >= 500) return 10;
  if (price >= 100) return 5;
  if (price >= 25) return 2.5;
  return 1;
}

function snapStrikeVal(raw, step) {
  if (step <= 0) return raw;
  return Math.round(
    raw / step
  ) * step;
}

function fmtStrikeVal(val, step) {
  if (step >= 1) {
    return Number(val).toFixed(0);
  }
  if (step >= 0.5) {
    return Number(val).toFixed(1);
  }
  return Number(val).toFixed(2);
}

function calcOptionPlan(
  sym,
  candles,
  anchor,
  isUp,
  vol,
  iv,
  tm,
  hits,
  harm,
  stopInfo,
  obMsg
) {
  const last =
    candles[candles.length - 1];
  const curP = last.close;
  const dtNow = barTimeDelta(
    candles,
    anchor.index,
    last.id,
    iv,
    tm
  );
  const sign = isUp ? 1 : -1;
  const p1x1 = Math.max(
    0,
    anchor.price + sign * vol * dtNow
  );
  const above1x1 = curP >= p1x1;
  const isOver =
    obMsg.includes("平衡超越");
  const majHit =
    hits.find(h => h.isMajor) ||
    hits[0];

  let targetP = p1x1;
  let winDateStr =
    "下個30~45天月結日";
  let minExpDate = fmtDate(
    addDays(last.date, 25),
    false
  );
  if (majHit) {
    const dtF = barTimeDelta(
      candles,
      anchor.index,
      majHit.targetIndex,
      iv,
      tm
    );
    targetP = Math.max(
      0,
      anchor.price +
        sign * vol * dtF
    );
    const diffSec = (
      majHit.estDate.getTime() -
      last.date.getTime()
    ) / 1000;
    const daysOut = Math.max(
      14,
      Math.round(diffSec / 86400) + 10
    );
    const dFmt = fmtDate(
      majHit.estDate,
      false
    );
    minExpDate = fmtDate(
      addDays(majHit.estDate, 7),
      false
    );
    winDateStr =
      "須涵蓋轉勢窗(" + dFmt +
      ")後1~2週（建議剩餘 " +
      daysOut + " 天以上）";
  }

  let bullOpt = above1x1;
  let stratName = "";
  let dirTag = "";
  let why = "";

  if (harm &&
    !harm.name.includes("回溯")) {
    bullOpt = harm.isBull;
    const lo = fmt(harm.przLo);
    const hi = fmt(harm.przHigh);
    targetP =
      (harm.przLo + harm.przHi) / 2;
    if (bullOpt) {
      stratName =
        "Bull Call Spread (牛市認購價差)";
      dirTag = "看漲反轉博弈";
      why = "觸及" + harm.name +
        "反轉區(" + lo + "~" + hi +
        ")，用價差單降低時間損耗並鎖定盈虧比";
    } else {
      stratName =
        "Bear Put Spread (熊市認沽價差)";
      dirTag = "看跌反轉博弈";
      why = "觸及" + harm.name +
        "反轉區(" + lo + "~" + hi +
        ")，買高行權賣低行權對沖高引伸波幅";
    }
  } else if (isOver) {
    bullOpt = !isUp;
    if (bullOpt) {
      stratName =
        "Bull Call Spread (超跌反彈價差)";
      dirTag = "平衡超越·短多";
      why = "下跌已觸發平衡超越，" +
        "防範空頭回補急彈，宜用價差單";
    } else {
      stratName =
        "Bear Put Spread (超漲回調價差)";
      dirTag = "平衡超越·短空";
      why = "升浪已觸發平衡超越，" +
        "防範獲利回吐，買Put建倉防護";
    }
  } else if (above1x1) {
    bullOpt = true;
    stratName =
      "Long Call / 牛市認購價差";
    dirTag = "多頭強勢突破";
    why = "正股穩守 1x1 強勢線上方，" +
      "順勢買入價內 Call 吃主升浪";
  } else {
    bullOpt = false;
    stratName =
      "Long Put / 熊市認沽價差";
    dirTag = "空頭弱勢破位";
    why = "正股受壓於 1x1 弱勢線下方，" +
      "順勢布局 Put 捕捉加速下探";
  }

  const step = strikeStepOf(
    sym,
    curP
  );
  const rawCons = bullOpt
    ? curP - step
    : curP + step;
  const consK = Math.max(
    step,
    snapStrikeVal(rawCons, step)
  );
  const rawAgg = bullOpt
    ? Math.max(curP + step, targetP)
    : Math.min(curP - step, targetP);
  const aggK = Math.max(
    step,
    snapStrikeVal(rawAgg, step)
  );
  const cStr = fmtStrikeVal(
    consK,
    step
  );
  const aStr = fmtStrikeVal(
    aggK,
    step
  );
  const cpType = bullOpt
    ? "Call" : "Put";
  let consDesc =
    "價內 " + cStr + " " + cpType +
    " (主力倉)";
  let aggDesc =
    "目標 " + aStr + " " + cpType +
    " (價差賣出腿)";
  let liveSummary = "";
  let ivDiag = "";

  const chains =
    st.optionContracts || [];
  const match =
    typeof findBestOptionMatch ===
    "function"
      ? findBestOptionMatch(
        chains,
        bullOpt,
        consK,
        minExpDate
      )
      : null;

  if (match) {
    const mK = fmtStrikeVal(
      match.strike,
      step
    );
    const prem = fmt(match.mid);
    const cost100 = fmt(
      match.mid * 100
    );
    const dltStr =
      match.delta !== 0
        ? " (Delta " +
          match.delta.toFixed(2) +
          ")"
        : "";
    consDesc =
      match.exp + " " + mK +
      cpType + " 權利金 $" + prem;
    liveSummary =
      "實盤報價：1張約 $" + cost100 +
      " 美元" + dltStr;

    const ivPct = match.iv * 100;
    const ivStr =
      ivPct.toFixed(1) + "%";
    if (ivPct >= 75) {
      ivDiag =
        "⚠️ IV高達 " + ivStr +
        "（期權偏貴），務必採用價差單" +
        "(Spread)對沖波幅回落";
    } else if (ivPct >= 35) {
      ivDiag =
        "✅ IV " + ivStr +
        " 處於健康區間，時間損耗適中，" +
        "適合波段持倉";
    } else if (ivPct > 0) {
      ivDiag =
        "💎 IV僅 " + ivStr +
        "（期權極便宜），轉勢窗爆發" +
        "可享方向+IV雙重暴利";
    }

    const leg2 = findBestOptionMatch(
      chains,
      bullOpt,
      aggK,
      match.exp
    );
    if (leg2 &&
      leg2.strike !== match.strike) {
      const l2K = fmtStrikeVal(
        leg2.strike,
        step
      );
      const l2P = fmt(leg2.mid);
      const netCost = Math.max(
        0.05,
        match.mid - leg2.mid
      );
      aggDesc =
        "賣 " + l2K + cpType +
        "($" + l2P + ") 淨本金 $" +
        fmt(netCost * 100);
    }
  }

  const trigP = snapStrikeVal(
    p1x1 > 0 ? p1x1 : curP,
    step
  );
  const stopStr = fmt(
    stopInfo.price
  );
  let alertTxt =
    "【期權作戰】" + stratName + "\n" +
    "合約：買 " + consDesc + "\n" +
    "配對：" + aggDesc + "\n";
  if (liveSummary) {
    alertTxt += liveSummary + "\n";
  }
  alertTxt +=
    "到期：" + winDateStr + "\n" +
    "風控：正股跌破/升破 " +
    stopStr + " 嚴格止損";

  return {
    strategyName: stratName,
    directionTag: dirTag,
    isBullish: bullOpt,
    expiryAdvice: winDateStr,
    conservativeStrike: consDesc,
    aggressiveStrike: aggDesc,
    stockTriggerPrice: trigP,
    stockStopPrice: stopInfo.price,
    liveQuoteSummary: liveSummary,
    ivDiagnosis: ivDiag,
    rationale: why,
    quickAlertNote: alertTxt
  };
}

function detectSwings(candles, iv) {
  let hi = -Infinity;
  let lo = Infinity;
  for (const c of candles) {
    if (c.high > hi) hi = c.high;
    if (c.low < lo) lo = c.low;
  }
  const span = (hi - lo) /
    Math.max(0.01, lo);
  const minTh = isIntraIv(iv)
    ? 0.006 : 0.025;
  const maxTh = isIntraIv(iv)
    ? 0.045 : 0.12;
  const mult = isIntraIv(iv)
    ? 0.10 : 0.14;
  const th = Math.max(
    minTh,
    Math.min(maxTh, span * mult)
  );
  const pts = [];
  let mode = 0;
  let cHi = candles[0].high;
  let cHiI = 0;
  let cLo = candles[0].low;
  let cLoI = 0;

  for (const c of candles) {
    if (c.high > cHi) {
      cHi = c.high;
      cHiI = c.id;
    }
    if (c.low < cLo) {
      cLo = c.low;
      cLoI = c.id;
    }
    if (mode === 0) {
      const up = (c.high - cLo) /
        Math.max(0.001, cLo);
      const dn = (cHi - c.low) /
        Math.max(0.001, cHi);
      if (up >= th) {
        pts.push({
          index: cLoI,
          date: candles[cLoI].date,
          price: cLo,
          isHigh: false
        });
        mode = 1;
        cHi = c.high;
        cHiI = c.id;
      } else if (dn >= th) {
        pts.push({
          index: cHiI,
          date: candles[cHiI].date,
          price: cHi,
          isHigh: true
        });
        mode = -1;
        cLo = c.low;
        cLoI = c.id;
      }
    } else if (mode === 1) {
      const drop = (cHi - c.low) /
        Math.max(0.001, cHi);
      if (drop >= th) {
        pts.push({
          index: cHiI,
          date: candles[cHiI].date,
          price: cHi,
          isHigh: true
        });
        mode = -1;
        cLo = c.low;
        cLoI = c.id;
      }
    } else {
      const rise = (c.high - cLo) /
        Math.max(0.001, cLo);
      if (rise >= th) {
        pts.push({
          index: cLoI,
          date: candles[cLoI].date,
          price: cLo,
          isHigh: false
        });
        mode = 1;
        cHi = c.high;
        cHiI = c.id;
      }
    }
  }
  return pts;
}

function buildMechSwings(
  candles,
  order
) {
  if (candles.length < 3) return [];
  const active = [candles[0]];
  for (let i = 1; i < candles.length; i++) {
    const cur = candles[i];
    const prev =
      active[active.length - 1];
    const inside =
      cur.high <= prev.high &&
      cur.low >= prev.low;
    if (!inside) active.push(cur);
  }
  if (active.length < 3) return [];
  const res = [];
  let dir = 0;
  let upCnt = 0;
  let dnCnt = 0;
  let extH = active[0];
  let extL = active[0];

  for (let i = 1; i < active.length; i++) {
    const c = active[i];
    const p = active[i - 1];
    const hh = c.high > p.high;
    const ll = c.low < p.low;
    if (hh && !ll) {
      upCnt++;
      dnCnt = 0;
    } else if (ll && !hh) {
      dnCnt++;
      upCnt = 0;
    }
    if (dir === 0) {
      if (upCnt >= order) {
        res.push({
          index: extL.id,
          date: extL.date,
          price: extL.low,
          isHigh: false
        });
        dir = 1;
        extH = c;
      } else if (dnCnt >= order) {
        res.push({
          index: extH.id,
          date: extH.date,
          price: extH.high,
          isHigh: true
        });
        dir = -1;
        extL = c;
      } else {
        if (c.high > extH.high) {
          extH = c;
        }
        if (c.low < extL.low) {
          extL = c;
        }
      }
    } else if (dir === 1) {
      if (c.high >= extH.high) {
        extH = c;
      }
      if (dnCnt >= order) {
        res.push({
          index: extH.id,
          date: extH.date,
          price: extH.high,
          isHigh: true
        });
        dir = -1;
        extL = c;
      }
    } else {
      if (c.low <= extL.low) {
        extL = c;
      }
      if (upCnt >= order) {
        res.push({
          index: extL.id,
          date: extL.date,
          price: extL.low,
          isHigh: false
        });
        dir = 1;
        extH = c;
      }
    }
  }
  const tail = dir >= 0 ? extH : extL;
  if (!res.length ||
    res[res.length - 1].index !==
    tail.id) {
    res.push({
      index: tail.id,
      date: tail.date,
      price: dir >= 0
        ? tail.high : tail.low,
      isHigh: dir >= 0
    });
  }
  return res;
}

function calcMechStop(
  candles,
  mechSwings,
  isUp,
  iv
) {
  const last =
    candles[candles.length - 1];
  const defUp = isIntraIv(iv)
    ? 0.985 : 0.96;
  const defDn = isIntraIv(iv)
    ? 1.015 : 1.04;
  const defLbl = isIntraIv(iv)
    ? "日內1.5%窄幅硬性止損"
    : "江恩4%標準保護止損";
  let stUp = 0;
  let stDn = 0;
  for (
    let i = candles.length - 1;
    i > 0;
    i--
  ) {
    const c = candles[i];
    const p = candles[i - 1];
    if (c.high > p.high &&
      c.low >= p.low && stDn === 0) {
      stUp++;
    } else if (c.low < p.low &&
      c.high <= p.high && stUp === 0) {
      stDn++;
    } else {
      break;
    }
  }
  const mid = (last.high + last.low) / 2;
  if (isUp) {
    if (stUp >= 7) {
      return {
        price: last.low * 0.996,
        reason: "連續" + stUp +
          "期單邊(7期法則收緊止損)"
      };
    }
    const prevH = candles.length >= 2
      ? candles[candles.length - 2].high
      : last.high;
    if (last.high > prevH &&
      last.close < last.open &&
      last.close < mid) {
      return {
        price: last.low * 0.996,
        reason: "出現三重信號頂部(" +
          "破低即止盈離場)"
      };
    }
    for (
      let i = mechSwings.length - 1;
      i >= 0;
      i--
    ) {
      const s = mechSwings[i];
      if (!s.isHigh &&
        s.price < last.close) {
        return {
          price: s.price * 0.995,
          reason: "機械擺動底(" +
            fmtDate(
              s.date,
              isIntraIv(iv)
            ) + ")"
        };
      }
    }
    return {
      price: last.close * defUp,
      reason: defLbl
    };
  } else {
    if (stDn >= 7) {
      return {
        price: last.high * 1.004,
        reason: "連續" + stDn +
          "期單邊(7期法則收緊止損)"
      };
    }
    const prevL = candles.length >= 2
      ? candles[candles.length - 2].low
      : last.low;
    if (last.low < prevL &&
      last.close > last.open &&
      last.close > mid) {
      return {
        price: last.high * 1.004,
        reason: "出現三重信號底部(" +
          "升破即空單平倉)"
      };
    }
    for (
      let i = mechSwings.length - 1;
      i >= 0;
      i--
    ) {
      const s = mechSwings[i];
      if (s.isHigh &&
        s.price > last.close) {
        return {
          price: s.price * 1.005,
          reason: "機械擺動頂(" +
            fmtDate(
              s.date,
              isIntraIv(iv)
            ) + ")"
        };
      }
    }
    return {
      price: last.close * defDn,
      reason: defLbl
    };
  }
}

function calcOverbalance(
  candles,
  swings,
  isUp,
  iv,
  tm
) {
  if (swings.length < 4) {
    return "波段數據累積中，平衡正常";
  }
  const last =
    candles[candles.length - 1];
  const u = unitNameOf(iv, tm);
  let maxDrop = 0;
  let maxBars = 0;
  for (let i = 1; i < swings.length; i++) {
    const a = swings[i - 1];
    const b = swings[i];
    const dt = Math.abs(barTimeDelta(
      candles,
      a.index,
      b.index,
      iv,
      tm
    ));
    if (isUp && a.isHigh && !b.isHigh) {
      maxDrop = Math.max(
        maxDrop,
        a.price - b.price
      );
      maxBars = Math.max(maxBars, dt);
    } else if (!isUp &&
      !a.isHigh && b.isHigh) {
      maxDrop = Math.max(
        maxDrop,
        b.price - a.price
      );
      maxBars = Math.max(maxBars, dt);
    }
  }
  const tail =
    swings[swings.length - 1];
  if (!tail || maxDrop <= 0) {
    return "時空平衡維持正常";
  }
  const curDt = Math.abs(barTimeDelta(
    candles,
    tail.index,
    last.id,
    iv,
    tm
  ));
  const curDp = isUp
    ? Math.max(0, tail.price - last.low)
    : Math.max(0, last.high - tail.price);
  const pOver = curDp > maxDrop;
  const tOver = curDt > maxBars &&
    curDp > maxDrop * 0.5;
  if (pOver || tOver) {
    return "⚠️已觸發平衡超越！當前" +
      "回調" + fmt(curDp) + "(" +
      Math.round(curDt) + u +
      ")已超前浪極值" +
      fmt(maxDrop) + "(" +
      Math.round(maxBars) + u +
      ")，防範反轉";
  }
  return "平衡正常（前浪最大回調" +
    fmt(maxDrop) + " / " +
    Math.round(maxBars) + u +
    "，當前" + fmt(curDp) + " / " +
    Math.round(curDt) + u + "）";
}

function calcVolumeDiag(candles) {
  const valid = candles.filter(
    c => c.volume > 0
  );
  if (valid.length < 60) {
    return "指數/無成交量數據，略過量能";
  }
  const n = candles.length;
  let r50 = 0;
  for (let i = n - 50; i < n; i++) {
    r50 += candles[i].volume || 0;
  }
  let p50 = 0;
  for (
    let i = Math.max(0, n - 100);
    i < n - 50;
    i++
  ) {
    p50 += candles[i].volume || 0;
  }
  let maxV = 1;
  for (
    let i = Math.max(0, n - 250);
    i < n;
    i++
  ) {
    if (candles[i].volume > maxV) {
      maxV = candles[i].volume;
    }
  }
  const curV =
    candles[n - 1].volume || 0;
  const shrink = curV / maxV;
  const tags = [];
  if (p50 > 0) {
    const ratio = r50 / p50;
    if (ratio >= 2.0) {
      tags.push(
        "50期吸籌動量比 " +
        ratio.toFixed(2) +
        "x(>2.0主力顯著放量)"
      );
    } else {
      tags.push(
        "50期量能動量比 " +
        ratio.toFixed(2) + "x"
      );
    }
  }
  if (shrink > 0 && shrink <= 0.25) {
    tags.push(
      "當前成交量僅區間峰值" +
      Math.round(shrink * 100) +
      "%（符合「地量見地價」特徵）"
    );
  }
  return tags.join("；");
}

function calcDailyGuide(
  dailyCandles,
  iv,
  isUpFan
) {
  if (!isIntraIv(iv)) return "";
  if (dailyCandles.length < 20) {
    return "日線定方向：載入日線結構中";
  }
  const dSw = detectSwings(
    dailyCandles,
    "1d"
  );
  const dAnc = pickAnchor(
    dailyCandles,
    dSw,
    null,
    "auto"
  );
  const dUp = !dAnc.isHigh;
  const dVol = calcVolatility(
    dailyCandles,
    dAnc,
    dSw,
    "1d",
    "trading"
  );
  const lastD = dailyCandles[
    dailyCandles.length - 1
  ];
  const dt = lastD.id - dAnc.index;
  const sign = dUp ? 1 : -1;
  const p1x1 = Math.max(
    0,
    dAnc.price + sign * dVol * dt
  );
  const above = lastD.close >= p1x1;
  const dirTxt = above
    ? "日線多頭強勢(1x1上方)"
    : "日線空頭弱勢(1x1下方)";
  const align = (above === isUpFan)
    ? "順應日線主趨勢"
    : "⚠️逆日線主方向(僅作短線反抽)";
  return dirTxt + "｜" + align;
}

function pickAnchor(
  candles,
  swings,
  customIdx,
  dir
) {
  if (
    customIdx != null &&
    customIdx >= 0 &&
    customIdx < candles.length
  ) {
    const c = candles[customIdx];
    let isH = false;
    if (dir === "up") {
      isH = false;
    } else if (dir === "down") {
      isH = true;
    } else {
      const mid =
        (c.high + c.low) / 2;
      isH = c.close < mid;
    }
    return {
      index: customIdx,
      date: c.date,
      price: isH ? c.high : c.low,
      isHigh: isH
    };
  }
  const start = Math.max(
    0,
    candles.length - 160
  );
  const recent = swings.filter(
    s => s.index >= start &&
      s.index < candles.length - 5
  );
  if (dir === "up") {
    const lows = recent.filter(
      s => !s.isHigh
    );
    if (lows.length) {
      return lows[lows.length - 1];
    }
  } else if (dir === "down") {
    const highs = recent.filter(
      s => s.isHigh
    );
    if (highs.length) {
      return highs[highs.length - 1];
    }
  } else if (recent.length) {
    return recent[recent.length - 1];
  }
  let best = candles[start];
  for (
    let i = start;
    i < candles.length;
    i++
  ) {
    if (dir === "down") {
      if (candles[i].high >
        best.high) {
        best = candles[i];
      }
    } else {
      if (candles[i].low <
        best.low) {
        best = candles[i];
      }
    }
  }
  const isH = dir === "down";
  return {
    index: best.id,
    date: best.date,
    price: isH ? best.high : best.low,
    isHigh: isH
  };
}

function calcVolatility(
  candles,
  anchor,
  swings,
  iv,
  tm
) {
  const effTm = isIntraIv(iv)
    ? "trading" : tm;
  const after = swings.filter(
    s => s.index > anchor.index + 3
  );
  if (after.length) {
    const n = after[0];
    const dp = Math.abs(
      n.price - anchor.price
    );
    const dt = Math.abs(barTimeDelta(
      candles,
      anchor.index,
      n.index,
      iv,
      effTm
    ));
    return dp / Math.max(1, dt);
  }
  const last =
    candles[candles.length - 1];
  const dp = Math.abs(
    last.close - anchor.price
  );
  const dt = Math.abs(barTimeDelta(
    candles,
    anchor.index,
    last.id,
    iv,
    effTm
  ));
  return dp / Math.max(1, dt);
}

function buildRays(
  candles,
  anchor,
  isUp,
  vol,
  endIdx,
  iv,
  tm
) {
  const specs = [
    ["8x1", 8],
    ["4x1", 4],
    ["3x1", 3],
    ["2x1", 2],
    ["1x1", 1],
    ["1x2", 0.5],
    ["1x3", 1 / 3],
    ["1x4", 0.25],
    ["1x8", 0.125]
  ];
  const sign = isUp ? 1 : -1;
  const step = Math.max(
    1,
    Math.floor(
      (endIdx - anchor.index) / 60
    )
  );
  return specs.map(([name, r]) => {
    const pts = [];
    for (
      let i = anchor.index;
      i <= endIdx;
      i += step
    ) {
      const dt = barTimeDelta(
        candles,
        anchor.index,
        i,
        iv,
        tm
      );
      const p = anchor.price +
        sign * vol * r * dt;
      if (p >= 0) {
        pts.push({ i, p });
      }
    }
    const dtEnd = barTimeDelta(
      candles,
      anchor.index,
      endIdx,
      iv,
      tm
    );
    const pEnd = Math.max(
      0,
      anchor.price +
        sign * vol * r * dtEnd
    );
    if (!pts.length ||
      pts[pts.length - 1].i < endIdx) {
      pts.push({
        i: endIdx,
        p: pEnd
      });
    }
    return {
      name,
      ratio: r,
      primary: name === "1x1",
      pts
    };
  });
}

function moonEvent(d) {
  const syn = 29.53058867;
  const diff =
    (d.getTime() / 1000 -
      947182440) / 86400;
  let ph = diff % syn;
  if (ph < 0) ph += syn;
  if (ph <= 1 || ph >= syn - 1) {
    return "天文新月窗口";
  }
  if (Math.abs(ph - syn / 2) <= 1) {
    return "天文滿月窗口";
  }
  return null;
}

function solarTerm(d) {
  const m = d.getMonth() + 1;
  const day = d.getDate();
  const terms = [
    [2, 4, "立春節氣(45度)"],
    [3, 21, "春分節氣(0度)"],
    [5, 6, "立夏節氣(45度)"],
    [6, 21, "夏至節氣(90度)"],
    [8, 8, "立秋節氣(135度)"],
    [9, 23, "秋分節氣(180度)"],
    [11, 7, "立冬節氣(225度)"],
    [12, 22, "冬至節氣(270度)"]
  ];
  for (const [tm, td, nm] of terms) {
    if (m === tm &&
      Math.abs(day - td) <= 1) {
      return nm;
    }
  }
  return null;
}

function calcTimeHits(
  candles,
  anchor,
  swings,
  vol,
  horizon,
  iv,
  tm
) {
  const fibs = isIntraIv(iv)
    ? [5, 8, 13, 21, 34, 55, 89, 144]
    : [
      5, 8, 13, 21, 34,
      55, 89, 144, 233
    ];
  const gann = isIntraIv(iv)
    ? [
      7, 12, 14, 18, 21, 24, 28,
      30, 42, 45, 49, 60, 72, 90
    ]
    : [
      7, 14, 28, 30, 42, 45, 49, 60,
      77, 90, 120, 144, 180, 270, 360
    ];
  const lastI = candles.length - 1;
  const lastD = candles[lastI].date;
  const map = {};
  const majorSet = new Set();
  const unit = unitNameOf(iv, tm);
  const modeSfx =
    (!isIntraIv(iv) &&
      tm === "calendar")
      ? "(自然日)" : "";

  const mapBar = (baseI, cnt) => {
    if (isIntraIv(iv) ||
      tm === "trading") {
      return baseI + cnt;
    }
    const baseD = dateForIndex(
      candles,
      baseI,
      iv
    );
    const addD = cnt * (
      iv === "1d" ? 1.0 :
      (iv === "1wk" ? 7.0 : 30.4375)
    );
    const tD = addDays(baseD, addD);
    const diffD =
      (tD.getTime() -
        lastD.getTime()) / 86400000;
    const step = iv === "1mo"
      ? 30.44
      : (iv === "1wk" ? 7.0 : 1.45);
    return lastI +
      Math.round(diffD / step);
  };

  const add = (t, msg, isMaj) => {
    const d = t - lastI;
    if (d >= 1 && d <= horizon) {
      if (!map[t]) map[t] = [];
      map[t].push(msg);
      if (isMaj) majorSet.add(t);
    }
  };

  for (const f of fibs) {
    add(
      mapBar(anchor.index, f),
      "費波那契第" + f + unit,
      false
    );
  }
  for (const g of gann) {
    let note = "";
    if (iv === "60m" && g === 24) {
      note = "(360度日循環)";
    } else if (iv === "60m" &&
      g === 49) {
      note = "(7x7短線周期)";
    } else if (iv === "30m" &&
      g === 48) {
      note = "(24小時360度)";
    }
    const isMaj = isIntraIv(iv)
      ? [
        21, 24, 30, 49, 60, 90
      ].includes(g)
      : [
        90, 180, 270, 360
      ].includes(g);
    add(
      mapBar(anchor.index, g),
      "江恩神奇數" + g + unit + note,
      isMaj
    );
  }

  if (!isIntraIv(iv) && vol > 0) {
    const sqU = Math.round(
      anchor.price / vol
    );
    add(
      mapBar(anchor.index, sqU),
      "零度線時價成正方" + modeSfx,
      true
    );
  }

  if (swings.length >= 2 && vol > 0) {
    const prevSw =
      swings[swings.length - 2];
    if (prevSw.isHigh !==
      anchor.isHigh) {
      const pDiff = Math.abs(
        prevSw.price - anchor.price
      );
      const crU = Math.round(
        pDiff / (2.0 * vol)
      );
      const midB = Math.floor(
        (prevSw.index + anchor.index) /
        2
      );
      add(
        mapBar(midB, crU),
        "雙1x1角度線幾何交叉",
        true
      );
    }
  }

  if (!isIntraIv(iv)) {
    const safeEnd = Math.max(
      1,
      lastI - 4
    );
    let topBar = candles[0];
    let botBar = candles[0];
    for (let i = 0; i < safeEnd; i++) {
      if (candles[i].high >
        topBar.high) {
        topBar = candles[i];
      }
      if (candles[i].low <
        botBar.low) {
        botBar = candles[i];
      }
    }
    const circles = iv === "1mo"
      ? [60, 90, 120, 180, 240, 360]
      : [90, 180, 270, 360];
    for (const c of circles) {
      let note = "";
      if (iv === "1wk" && c === 180) {
        note = "(約3.5年)";
      } else if (iv === "1wk" &&
        c === 360) {
        note = "(約7年)";
      } else if (iv === "1mo" &&
        c === 120) {
        note = "(10年周期)";
      } else if (iv === "1mo" &&
        c === 360) {
        note = "(30年土星)";
      }
      add(
        mapBar(topBar.id, c),
        "歷史大頂滿" + c + unit + note,
        true
      );
      add(
        mapBar(botBar.id, c),
        "歷史大底滿" + c + unit + note,
        true
      );
    }
  }

  const lastSw =
    swings[swings.length - 1];
  if (lastSw &&
    lastSw.index !== anchor.index) {
    const subN = isIntraIv(iv)
      ? [7, 12, 18, 21, 30]
      : [8, 13, 21, 34, 55];
    for (const f of subN) {
      add(
        mapBar(lastSw.index, f),
        "次波段第" + f + unit,
        false
      );
    }
  }

  if (iv === "1d") {
    for (let d = 1; d <= horizon; d++) {
      const est = addDays(
        lastD,
        d * 1.45
      );
      const m = moonEvent(est);
      if (m) add(lastI + d, m, false);
      const sterm = solarTerm(est);
      if (sterm) {
        add(lastI + d, sterm, false);
      }
    }
  }

  const hits = [];
  const keys = Object.keys(map)
    .map(Number)
    .sort((a, b) => a - b);
  for (const k of keys) {
    const rs = map[k];
    const isMaj = majorSet.has(k);
    const hasKey = rs.some(
      x => x.includes("18") ||
        x.includes("21") ||
        x.includes("30") ||
        x.includes("49") ||
        x.includes("55") ||
        x.includes("89") ||
        x.includes("90") ||
        x.includes("144") ||
        x.includes("180") ||
        x.includes("360") ||
        x.includes("正方") ||
        x.includes("交叉")
    );
    if (isMaj ||
      rs.length >= 2 || hasKey) {
      hits.push({
        targetIndex: k,
        estDate: dateForIndex(
          candles,
          k,
          iv
        ),
        reasons: rs,
        strength: rs.length,
        isMajor: isMaj
      });
    }
  }
  return hits;
}

function calcFibs(candles, swings) {
  const sub = candles.slice(-260);
  let hi = -Infinity;
  let lo = Infinity;
  for (const c of sub) {
    if (c.high > hi) hi = c.high;
    if (c.low < lo) lo = c.low;
  }
  const span = hi - lo;
  const ratios = [
    0.236, 0.382, 0.5,
    0.618, 0.786, 1.272
  ];
  const minor = [];
  if (swings.length >= 2) {
    const a =
      swings[swings.length - 2];
    const b =
      swings[swings.length - 1];
    const mHi = Math.max(
      a.price,
      b.price
    );
    const mLo = Math.min(
      a.price,
      b.price
    );
    for (const r of ratios) {
      minor.push(
        mHi - (mHi - mLo) * r
      );
    }
  }
  return ratios.map(r => {
    const p = hi - span * r;
    const conf = minor.some(
      m => Math.abs(m - p) /
        Math.max(1, p) < 0.018
    );
    return {
      ratio: r,
      label: "黃金" +
        Math.round(r * 1000),
      price: p,
      conf
    };
  });
}

function calcGannPct(candles) {
  const sub = candles.slice(-260);
  let hi = -Infinity;
  let lo = Infinity;
  for (const c of sub) {
    if (c.high > hi) hi = c.high;
    if (c.low < lo) lo = c.low;
  }
  const span = hi - lo;
  const gm = Math.sqrt(
    Math.max(0.01, hi * lo)
  );
  const specs = [
    [0.125, "1/8(12.5%)", false],
    [0.250, "2/8(25%)", true],
    [1 / 3, "1/3(33.3%)", true],
    [0.375, "3/8(37.5%)", false],
    [0.500, "4/8(50%中軸)", true],
    [0.625, "5/8(62.5%)", false],
    [2 / 3, "2/3(66.7%)", true],
    [0.750, "6/8(75%)", true],
    [0.875, "7/8(87.5%)", false],
    [1.125, "延伸112.5%", false],
    [4 / 3, "延伸133.3%", false],
    [5 / 3, "延伸166.7%", false],
    [2.000, "延伸200%", false]
  ];
  const levels = specs.map(
    ([r, lbl, maj]) => ({
      ratio: r,
      label: lbl,
      price: lo + span * r,
      isMajor: maj
    })
  );
  return { levels, gm };
}

function checkCompletedValid(
  candles,
  dIdx,
  isBull,
  xPrice,
  przLo,
  przHi
) {
  const start = dIdx + 1;
  if (start >= candles.length) {
    return { ok: true, active: true };
  }
  let brokeAt = -1;
  if (isBull) {
    const floor = Math.min(
      przLo * 0.985,
      xPrice * 0.99
    );
    for (
      let i = start;
      i < candles.length;
      i++
    ) {
      if (candles[i].low < floor) {
        brokeAt = i;
        break;
      }
    }
  } else {
    const ceil = Math.max(
      przHi * 1.015,
      xPrice * 1.01
    );
    for (
      let i = start;
      i < candles.length;
      i++
    ) {
      if (candles[i].high > ceil) {
        brokeAt = i;
        break;
      }
    }
  }
  if (brokeAt === -1) {
    return { ok: true, active: true };
  }
  const held = brokeAt - dIdx;
  return {
    ok: held >= 4,
    active: false
  };
}

function evalCompleted(
  x,
  a,
  b,
  c,
  d,
  candles,
  isBack
) {
  const isBull = !x.isHigh && a.isHigh;
  if (isBull) {
    const ok = a.isHigh &&
      !b.isHigh && c.isHigh &&
      !d.isHigh && a.price > c.price &&
      c.price > b.price &&
      b.price > d.price;
    if (!ok) return null;
  } else {
    const ok = !a.isHigh &&
      b.isHigh && !c.isHigh &&
      d.isHigh && a.price < c.price &&
      c.price < b.price &&
      b.price < d.price;
    if (!ok) return null;
  }
  const xa = Math.abs(
    a.price - x.price
  );
  const ab = Math.abs(
    b.price - a.price
  );
  const bc = Math.abs(
    c.price - b.price
  );
  const ad = Math.abs(
    d.price - a.price
  );
  if (xa <= 0 || ab <= 0 ||
    bc <= 0) {
    return null;
  }
  const abR = ab / xa;
  const adR = ad / xa;
  let name = "";
  if (
    abR >= 0.35 && abR <= 0.54 &&
    adR >= 0.82 && adR <= 0.94
  ) {
    name = isBull
      ? "看漲蝙蝠形態"
      : "看跌蝙蝠形態";
  } else if (
    abR >= 0.55 && abR <= 0.68 &&
    adR >= 0.73 && adR <= 0.84
  ) {
    name = isBull
      ? "看漲伽利222"
      : "看跌伽利222";
  } else {
    const cd = Math.abs(
      d.price - c.price
    );
    if (cd / ab >= 0.88 &&
      cd / ab <= 1.35) {
      name = isBull
        ? "看漲ABCD形態"
        : "看跌ABCD形態";
    }
  }
  if (!name) return null;
  const przLo = d.price * 0.985;
  const przHi = d.price * 1.015;
  const chk = checkCompletedValid(
    candles,
    d.index,
    isBull,
    x.price,
    przLo,
    przHi
  );
  if (!chk.ok) return null;

  const fullName = isBack
    ? name + "(回溯)" : name;
  return {
    active: chk.active,
    pat: {
      name: fullName,
      isBull,
      done: true,
      nodes: [
        { l: "X", ...x },
        { l: "A", ...a },
        { l: "B", ...b },
        { l: "C", ...c },
        { l: "D", ...d }
      ],
      przLo,
      przHi,
      dIdx: d.index,
      dDate: d.date
    }
  };
}

function projectXABC(
  x,
  a,
  b,
  c,
  candles,
  lastI,
  lastD,
  stepDays
) {
  const xa = Math.abs(
    a.price - x.price
  );
  const ab = Math.abs(
    b.price - a.price
  );
  if (xa <= 0 || ab <= 0) {
    return null;
  }
  const abR = ab / xa;
  const isBull = !x.isHigh && a.isHigh;
  let name = "";
  let bcR = 1.272;
  if (abR >= 0.35 && abR <= 0.54) {
    name = isBull
      ? "潛在看漲蝙蝠222"
      : "潛在看跌蝙蝠222";
    bcR = 1.618;
  } else if (
    abR >= 0.55 && abR <= 0.72
  ) {
    name = isBull
      ? "潛在看漲伽利222"
      : "潛在看跌伽利222";
    bcR = 1.272;
  } else {
    name = isBull
      ? "潛在看漲ABCD"
      : "潛在看跌ABCD";
    bcR = 1.272;
  }

  let dP = 0;
  let ext1618 = 0;
  if (isBull) {
    const cb = c.price - b.price;
    if (!a.isHigh || b.isHigh ||
      !c.isHigh || cb <= 0) {
      return null;
    }
    dP = c.price - bcR * cb;
    ext1618 = c.price - 1.618 * cb;
    if (dP <= 0 ||
      a.price <= c.price ||
      c.price <= b.price ||
      b.price <= dP) {
      return null;
    }
  } else {
    const bc = b.price - c.price;
    if (a.isHigh || !b.isHigh ||
      c.isHigh || bc <= 0) {
      return null;
    }
    dP = c.price + bcR * bc;
    ext1618 = c.price + 1.618 * bc;
    if (a.price >= c.price ||
      c.price >= b.price ||
      b.price >= dP) {
      return null;
    }
  }

  const przLo = dP * 0.985;
  const przHi = dP * 1.015;
  for (
    let i = c.index + 1;
    i < candles.length;
    i++
  ) {
    const bar = candles[i];
    if (isBull) {
      const floor = Math.min(
        przLo,
        ext1618
      );
      if (bar.low < floor ||
        bar.low < x.price ||
        bar.high > c.price) {
        return null;
      }
    } else {
      const ceil = Math.max(
        przHi,
        ext1618
      );
      if (bar.low < b.price ||
        bar.low < c.price ||
        bar.high > ceil ||
        bar.high > x.price) {
        return null;
      }
    }
  }

  const abBars = Math.max(
    3,
    b.index - a.index
  );
  const tIdx = Math.max(
    lastI + 1,
    c.index + abBars
  );
  const estD = addDays(
    lastD,
    (tIdx - lastI) * stepDays
  );
  const dNode = {
    index: tIdx,
    date: estD,
    price: dP,
    isHigh: !isBull
  };
  return {
    name,
    isBull,
    done: false,
    nodes: [
      { l: "X", ...x },
      { l: "A", ...a },
      { l: "B", ...b },
      { l: "C", ...c },
      { l: "D", ...dNode }
    ],
    przLo,
    przHi,
    dIdx: tIdx,
    dDate: estD
  };
}

function detectHarmonics(
  candles,
  swings,
  iv
) {
  const n = swings.length;
  if (n < 4 || !candles.length) {
    return null;
  }
  const lastI = candles.length - 1;
  const lastD = candles[lastI].date;
  const step = iv === "1mo"
    ? 30.44
    : (iv === "1wk"
      ? 7.0
      : (isIntraIv(iv) ? 0.08 : 1.45));
  const maxShift = Math.min(
    18,
    n - 4
  );
  let fallback = null;

  for (
    let shift = 0;
    shift <= maxShift;
    shift++
  ) {
    const endPos = n - 1 - shift;
    const isBack = shift > 0;
    if (endPos >= 4) {
      const hit = evalCompleted(
        swings[endPos - 4],
        swings[endPos - 3],
        swings[endPos - 2],
        swings[endPos - 1],
        swings[endPos],
        candles,
        isBack
      );
      if (hit) {
        if (hit.active) {
          return hit.pat;
        }
        if (!fallback) {
          fallback = hit.pat;
        }
      }
    }
    if (shift === 0) {
      const proj = projectXABC(
        swings[n - 4],
        swings[n - 3],
        swings[n - 2],
        swings[n - 1],
        candles,
        lastI,
        lastD,
        step
      );
      if (proj) return proj;
    }
  }
  return fallback;
}
