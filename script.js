const STORAGE_KEY = "alyousfi_points_state_v2";

const COLLECT_POINTS_MAP = {
  200: 10,
  300: 20,
  500: 30,
  1000: 40,
  2000: 50,
  3000: 60,
  5000: 70
};

const TIER_PREFIX_RULES = [
  { prefix: "500", tier: 5000 },
  { prefix: "300", tier: 3000 },
  { prefix: "200", tier: 2000 },
  { prefix: "100", tier: 1000 },
  { prefix: "50", tier: 500 },
  { prefix: "30", tier: 300 },
  { prefix: "20", tier: 200 }
];

function defaultState() {
  return {
    registered: false,
    pendingOtp: null,
    user: null,
    points: 0,
    hasRedeemed150Before: false,
    debtPoints: 0,
    activeLoan: null,
    wallet: [],
    usedCards: []
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultState(), ...JSON.parse(raw) } : defaultState();
  } catch (e) {
    return defaultState();
  }
}

function saveState(nextState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
}

let state = loadState();

function togglePackages() {
  const box = document.getElementById("packagesBox");
  if (!box) return;
  box.style.display = box.style.display === "none" ? "block" : "none";
}

function handleCardLogin() {
  const cardInput = document.getElementById("cardInput");
  const hiddenPass = document.getElementById("hiddenPassword");
  const rememberCheck = document.getElementById("rememberCard");
  if (!cardInput || !hiddenPass) return true;

  const val = cardInput.value.trim();
  hiddenPass.value = val;
  if (rememberCheck && rememberCheck.checked && val) {
    localStorage.setItem("alyousfi_last_card", val);
  }
  return true;
}

window.addEventListener("DOMContentLoaded", () => {
  const savedCard = localStorage.getItem("alyousfi_last_card");
  const cardInput = document.getElementById("cardInput");
  if (savedCard && cardInput && !cardInput.value) {
    cardInput.value = savedCard;
  }
  renderPointsUI();
});

function showNotice(msg, type = "info") {
  const notice = document.getElementById("pointsNotice");
  if (!notice) return;
  notice.className = "points-notice notice-" + type;
  notice.textContent = msg;
  notice.style.display = "block";
}

function hideNotice() {
  const notice = document.getElementById("pointsNotice");
  if (notice) notice.style.display = "none";
}

function togglePointsSection() {
  const sec = document.getElementById("pointsSection");
  if (!sec) return;
  const isHidden = sec.style.display === "none";
  sec.style.display = isHidden ? "block" : "none";
  if (isHidden) renderPointsUI();
}
function hideAllSubViews() {
  ["notRegisteredView", "existingUserView", "newAccountView", "otpView", "pointsDashboard"].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.style.display = "none";
  });
}

function renderPointsUI() {
  hideAllSubViews();
  if (state.pendingOtp) {
    const otpEl = document.getElementById("otpView");
    if (otpEl) otpEl.style.display = "block";
    return;
  }
  if (!state.registered) {
    const notRegEl = document.getElementById("notRegisteredView");
    if (notRegEl) notRegEl.style.display = "block";
    return;
  }
  const dashEl = document.getElementById("pointsDashboard");
  if (dashEl) dashEl.style.display = "block";

  const balEl = document.getElementById("userPointsBalance");
  if (balEl) balEl.textContent = state.points;

  const debtBadge = document.getElementById("userDebtBadge");
  const debtAmount = document.getElementById("userDebtAmount");
  if (debtBadge && debtAmount) {
    if (state.debtPoints > 0) {
      debtBadge.style.display = "inline-block";
      debtAmount.textContent = state.debtPoints + " نقطة";
    } else {
      debtBadge.style.display = "none";
    }
  }
}

function openLoginForm() {
  hideNotice();
  hideAllSubViews();
  const el = document.getElementById("existingUserView");
  if (el) el.style.display = "block";
}

function showNewAccountView() {
  hideNotice();
  hideAllSubViews();
  const el = document.getElementById("newAccountView");
  if (el) el.style.display = "block";
}

function sendOtpCode(isNew = false) {
  hideNotice();
  let name = "", phone = "";
  if (isNew) {
    name = document.getElementById("regName").value.trim();
    phone = document.getElementById("regPhone").value.trim();
    const pass = document.getElementById("regPass").value;
    const pass2 = document.getElementById("regPassConfirm").value;
    if (!name || !phone || !pass || !pass2) {
      return showNotice("يرجى تعبئة جميع الحقول الأربع.", "error");
    }
    if (pass !== pass2) {
      return showNotice("كلمة المرور وتأكيد كلمة المرور غير متطابقين.", "error");
    }
    state.user = { name, phone, pass };
  } else {
    name = document.getElementById("loginName").value.trim();
    phone = document.getElementById("loginPhone").value.trim();
    if (!name || !phone) {
      return showNotice("يرجى إدخال الاسم ورقم الجوال.", "error");
    }
    state.user = { ...(state.user || {}), name, phone };
  }

  const code = String(Math.floor(1000 + Math.random() * 9000));
  state.pendingOtp = code;
  saveState(state);
  renderPointsUI();
  showNotice("لقد قمنا بإرسال إليك رمز، تفقد قسم الرسائل النصية أو واتساب (رمز الاختبار: " + code + ")", "info");
}

function verifyOtpCode() {
  const inputEl = document.getElementById("otpInput");
  const input = inputEl ? inputEl.value.trim() : "";
  if (!input) {
    return showNotice("يرجى إدخال رمز التحقق أولاً.", "error");
  }
  state.pendingOtp = null;
  state.registered = true;
  if (inputEl) inputEl.value = "";
  saveState(state);
  renderPointsUI();
  openPointsTab("collect");
  showNotice("تم احتسابك في قسم النقاط", "success");
}

function openPointsTab(tabName) {
  hideNotice();
  ["collect", "loan", "redeem", "wallet"].forEach((t) => {
    const panel = document.getElementById("tab-" + t);
    if (panel) panel.style.display = t === tabName ? "block" : "none";
  });

  if (tabName === "loan") renderLoanTab();
  if (tabName === "wallet") renderWalletTab();
}

function detectCardTierAndPoints(code) {
  for (const rule of TIER_PREFIX_RULES) {
    if (code.startsWith(rule.prefix)) {
      return {
        tier: rule.tier,
        points: COLLECT_POINTS_MAP[rule.tier] || 0
      };
    }
  }
  return null;
}

function collectPointsFromCard() {
  const codeEl = document.getElementById("collectCardCode");
  const code = codeEl ? codeEl.value.trim() : "";
  if (!code) {
    return showNotice("يرجى إدخال رقم الكرت أولاً.", "error");
  }

  if (!Array.isArray(state.usedCards)) {
    state.usedCards = [];
  }

  if (state.usedCards.includes(code)) {
    return showNotice("تم احتساب نقاط هذا الكرت مسبقًا ولا يمكن استخدامه مرة أخرى.", "error");
  }

  const detected = detectCardTierAndPoints(code);
  if (!detected) {
    return showNotice("رقم الكرت غير مطابق لأي فئة معروفة.", "error");
  }

  const earned = detected.points;
  state.usedCards.push(code);
  if (codeEl) codeEl.value = "";

  if (state.debtPoints > 0) {
    if (earned >= state.debtPoints) {
      const leftover = earned - state.debtPoints;
      state.debtPoints = 0;
      state.activeLoan = null;
      state.points += leftover;
      saveState(state);
      renderPointsUI();
      return showNotice("تم تسديد الدين بالكامل بنجاح وإضافة " + leftover + " نقطة إلى رصيدك.", "success");
    } else {
      const paidNow = earned;
      state.debtPoints -= earned;
      saveState(state);
      renderPointsUI();
      return showNotice("تم خصم " + paidNow + " نقطة تلقائيًا لسداد جزء من الدين. المتبقي: " + state.debtPoints + " نقطة.", "info");
    }
  }

  state.points += earned;
  saveState(state);
  renderPointsUI();
  showNotice("تم التعرّف على فئة " + detected.tier + " وإضافة " + earned + " نقطة إلى رصيدك بنجاح.", "success");
}

function renderLoanTab() {
  const msgEl = document.getElementById("loanStatusMessage");
  const listEl = document.getElementById("loanOptionsList");
  const resEl = document.getElementById("loanIssuedResult");
  if (resEl) resEl.style.display = "none";
  if (!msgEl || !listEl) return;

  if (!state.hasRedeemed150Before && state.points < 150) {
    listEl.style.display = "none";
    msgEl.className = "points-info-msg points-notice notice-error";
    msgEl.textContent = "عذرا هذا الخيار غير متاح حاليا قم بتجميع نقاط اولا.";
    return;
  }

  if (!state.hasRedeemed150Before) {
    listEl.style.display = "none";
    msgEl.className = "points-info-msg points-notice notice-info";
    msgEl.textContent = "لفتح خيار السلف، يجب أولًا استبدال 150 نقطة بكرت سابقًا.";
    return;
  }

  if (state.debtPoints > 0 || state.activeLoan) {
    listEl.style.display = "none";
    msgEl.className = "points-info-msg points-notice notice-error";
    msgEl.textContent = "لا يمكنك الاستلاف لوجود دين سلف سابق أو سلف لم يتم تسديده.";
    return;
  }

  msgEl.className = "points-info-msg points-notice notice-success";
  msgEl.textContent = "أنت مؤهل للاستلاف (كرت واحد فقط). اختر الفئة المطلوبة:";
  listEl.style.display = "block";
}

function generateCardCode(tier) {
  const rand = Math.floor(100000 + Math.random() * 900000);
  return "YSF-" + tier + "-" + rand;
}

function requestLoanCard(tier, costPoints) {
  if (!state.hasRedeemed150Before) {
    return showNotice("يجب استبدال 150 نقطة بكرت سابقًا قبل طلب السلف.", "error");
  }
  if (state.debtPoints > 0 || state.activeLoan) {
    return showNotice("لا يمكنك الاستلاف أكثر من مرة أو وعليك دين سلف.", "error");
  }

  const cardCode = generateCardCode(tier);
  state.debtPoints = costPoints;
  state.activeLoan = { tier, costPoints, code: cardCode };
  state.wallet.unshift({
    type: "سلف",
    tier,
    code: cardCode,
    costPoints,
    date: new Date().toLocaleDateString("ar-YE")
  });
  saveState(state);
  renderPointsUI();
  renderLoanTab();

  const resEl = document.getElementById("loanIssuedResult");
  if (resEl) {
    resEl.style.display = "block";
    resEl.innerHTML =
      "<div>تم طلب الكرت — فئة الكرت: <strong>" + tier + "</strong></div>" +
      '<div class="card-code-row"><span>رقم الكرت: <strong>' + cardCode + "</strong></span>" +
      '<button type="button" class="btn-copy" onclick="copyText(\'' + cardCode + '\')">نسخ</button></div>';
  }
}

function redeemPointsCard(tier, costPoints) {
  if (state.points < costPoints) {
    return showNotice("نقاطك الحالية غير كافية لشراء كرت فئة " + tier + " (المطلوب " + costPoints + " نقطة).", "error");
  }

  state.points -= costPoints;
  if (costPoints >= 150) {
    state.hasRedeemed150Before = true;
  }

  const cardCode = generateCardCode(tier);
  state.wallet.unshift({
    type: "شراء بالنقاط",
    tier,
    code: cardCode,
    costPoints,
    date: new Date().toLocaleDateString("ar-YE")
  });

  saveState(state);
  renderPointsUI();
  openRedeemModal(tier, cardCode);
}

function openRedeemModal(tier, code) {
  const modal = document.getElementById("redeemModal");
  const tierEl = document.getElementById("redeemModalTier");
  const codeEl = document.getElementById("redeemModalCode");
  if (!modal || !tierEl || !codeEl) return;
  tierEl.textContent = "الفئة: " + tier;
  codeEl.textContent = code;
  modal.style.display = "flex";
}

function closeRedeemModal() {
  const modal = document.getElementById("redeemModal");
  if (modal) modal.style.display = "none";
}

function copyRedeemModalCode() {
  const codeEl = document.getElementById("redeemModalCode");
  if (codeEl && codeEl.textContent.trim()) {
    copyText(codeEl.textContent.trim());
  }
}

function renderWalletTab() {
  const container = document.getElementById("walletCardsList");
  if (!container) return;

  if (!state.wallet || state.wallet.length === 0) {
    container.innerHTML = '<p class="points-info-msg">لا توجد كروت في المحفظة حتى الآن.</p>';
    return;
  }

  container.innerHTML = state.wallet
    .map(
      (item) =>
        '<div class="wallet-card-item">' +
        "<div><strong>نوع العملية:</strong> " + item.type + " — <strong>الفئة:</strong> " + item.tier + "</div>" +
        '<div class="card-code-row"><span>رقم الكرت: <strong>' + item.code + "</strong></span>" +
        '<button type="button" class="btn-copy" onclick="copyText(\'' + item.code + '\')">نسخ</button></div>' +
        "</div>"
    )
    .join("");
}

function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showNotice("تم نسخ رقم الكرت: " + text, "success");
    });
  } else {
    const temp = document.createElement("textarea");
    temp.value = text;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
    showNotice("تم نسخ رقم الكرت: " + text, "success");
  }
}
