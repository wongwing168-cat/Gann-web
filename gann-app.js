// ... existing code ...
  selBar: null,
  customCrossP: null,
  optionContracts: [],
  histBars: 120,
// ... existing code ...
  st.customAnc = null;
  st.selBar = null;
  st.customCrossP = null;
  st.optionContracts = [];
  st.panOff = 0;
  savePrefs();
// ... existing code ...
    document.getElementById(
      "srcTag"
    ).textContent = data.src;
    runAnalysis();
    if (st.market === "us") {
      fetchOptionChain(sym, false)
        .then(optRes => {
          if (myId === st.reqId &&
            optRes?.list?.length) {
            st.optionContracts =
              optRes.list;
            runAnalysis();
          }
        });
    }
  } catch (err) {
// ... existing code ...
  document.getElementById(
    "optAgg"
  ).textContent =
    "目標：" +
    opt.aggressiveStrike;
  const liveEl = document.getElementById(
    "optLive"
  );
  if (opt.liveQuoteSummary) {
    liveEl.textContent =
      opt.liveQuoteSummary;
    liveEl.style.display = "block";
  } else {
    liveEl.style.display = "none";
  }
  const ivEl = document.getElementById(
    "optIv"
  );
  if (opt.ivDiagnosis) {
    ivEl.textContent =
      opt.ivDiagnosis;
    ivEl.style.display = "block";
  } else {
    ivEl.style.display = "none";
  }
  document.getElementById(
    "optExp"
  ).textContent =
    "到期：" + opt.expiryAdvice;
// ... existing code ...
    "主力行權價：" +
      opt.conservativeStrike,
    "目標價差腿：" +
      opt.aggressiveStrike,
    "到期窗口：" + opt.expiryAdvice
  );
  if (opt.liveQuoteSummary) {
    lines.push(
      opt.liveQuoteSummary
    );
  }
  if (opt.ivDiagnosis) {
    lines.push(
      "引伸波幅診斷：" +
      opt.ivDiagnosis
    );
  }
  lines.push(
    "推演依據：" + opt.rationale,
    "",
// ... existing code ...
