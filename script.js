const $ = (s) => document.querySelector(s),
  $$ = (s) => [...document.querySelectorAll(s)],
  bn = (n) => n.toLocaleString("bn-BD");
const pages = $$(".page"),
  E = ["💖", "💕", "🌹", "✨", "🎉", "😍", "🥰", "💘"];
let cur = 0,
  gt,
  tt,
  AC,
  on = true,
  hold = false;

/* ---------- সাউন্ড (কোনো ফাইল লাগে না) ---------- */
function tone(f, t = 0, d = 0.15, type = "sine", v = 0.15) {
  if (!on || hold) return;
  AC = AC || new (window.AudioContext || webkitAudioContext)();
  if (AC.state == "suspended") AC.resume();
  const o = AC.createOscillator(),
    g = AC.createGain(),
    s = AC.currentTime + t;
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(v, s);
  g.gain.exponentialRampToValueAtTime(0.001, s + d);
  o.connect(g);
  g.connect(AC.destination);
  o.start(s);
  o.stop(s + d);
}
const pop = () => tone(500 + Math.random() * 500, 0, 0.12, "triangle");
const win = () =>
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.1, 0.3));
const scale = [262, 294, 330, 392, 440, 523, 587, 659];
addEventListener(
  "pointerdown",
  () =>
    setInterval(() => {
      if (Math.random() < 0.7)
        tone(scale[(Math.random() * 8) | 0], 0, 1.2, "sine", 0.035);
    }, 650),
  { once: true },
);
$("#snd").onclick = (e) => {
  on = !on;
  e.target.textContent = on ? "🔊" : "🔇";
};

/* ---------- ব্যাকগ্রাউন্ড ইমোজি ---------- */
for (let i = 0; i < 18; i++) {
  const s = document.createElement("span");
  s.textContent = E[i % 8];
  s.style.cssText = `left:${Math.random() * 100}%;font-size:${18 + Math.random() * 26}px;animation-duration:${8 + Math.random() * 10}s;animation-delay:-${Math.random() * 14}s`;
  $("#bg").append(s);
}

/* ---------- কনফেটি ---------- */
function burst(x = innerWidth / 2, y = innerHeight / 2, n = 36) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement("span"),
      a = Math.random() * 6.28,
      d = 80 + Math.random() * 220;
    s.className = "fx";
    s.textContent = E[i % 8];
    s.style.cssText = `left:${x}px;top:${y}px;--x:${Math.cos(a) * d}px;--y:${Math.sin(a) * d + 120}px`;
    document.body.append(s);
    setTimeout(() => s.remove(), 1500);
  }
}

/* ---------- পেজ নেভিগেশন ---------- */
function go(n) {
  clearInterval(gt);
  clearInterval(tt);
  cur = n;
  pages.forEach((p, i) => p.classList.toggle("on", i == n));
  $("#bar i").style.width = (n / (pages.length - 1)) * 100 + "%";
  scrollTo(0, 0);
  if (n == 3) game();
  if (n == 5) {
    qi = qs = 0;
    quiz();
  }
  if (n == 9) type();
}
const unlock = (i) => (pages[i].querySelector("[data-go]").hidden = false);
document.addEventListener("click", (e) => {
  if (e.target.closest("[data-go]")) {
    pop();
    go(cur + 1);
  }
});

/* ---------- পেজ ২: পালানো "না" বাটন ---------- */
let tries = 0;
const H = [
  "এই যে, ভুল বাটনে চাপ দিলে! 😏",
  "আহা, হাত ফসকে গেছে বুঝি? 🤭",
  '"না" বাটনটা ভয়ে ছোট হয়ে যাচ্ছে 🥺',
  '"হ্যাঁ" বাটনটা কিন্তু দিন দিন মোটা হচ্ছে 😂',
  'জামাইয়ের কাছে "না" বলার অনুমতি নেই! 🚫',
  'আরে বাবা, "হ্যাঁ" বললেই তো সব মিটে যায় 😘',
  '"না" বাটনের এখন শ্বাস নিতে কষ্ট হচ্ছে 😵',
  'শেষ সুযোগ, বউ! "হ্যাঁ" চাপো 🥹',
  '"না" বাটন লজ্জা পেয়ে পালিয়েছে 🙈 এখন শুধু "হ্যাঁ"-ই আছে 😎',
];
const no = $("#no"),
  yes = $("#yes");
no.onclick = () => {
  tries++;
  pop();
  $("#hint").textContent = H[Math.min(tries, H.length) - 1];
  yes.style.fontSize = Math.min(1.05 * Math.pow(1.3, tries), 3.4) + "rem";
  no.style.fontSize = Math.max(1.05 * Math.pow(0.8, tries), 0.45) + "rem";
  if (tries >= H.length) no.hidden = true;
};
yes.onclick = () => {
  win();
  burst();
  setTimeout(() => go(2), 900);
};

/* ---------- কার্ড ডেক (কারণ + কুপন) ---------- */
function deck(el, items, done) {
  let n = 0;
  items.forEach(([e, t, d]) => {
    const c = document.createElement("div");
    c.className = "card";
    c.tabIndex = 0;
    c.innerHTML = `<div class="f">💌<br>ট্যাপ করো</div><div class="b"><span>${e}</span><b>${t}</b><small>${d}</small></div>`;
    c.onclick = (ev) => {
      if (c.classList.contains("open")) return;
      c.classList.add("open");
      pop();
      burst(ev.clientX || innerWidth / 2, ev.clientY || 300, 10);
      if (++n == items.length) done();
    };
    c.onkeydown = (ev) => {
      if (ev.key == "Enter" || ev.key == " ") c.click();
    };
    el.append(c);
  });
}
deck(
  $("#reasons"),
  [
    ["😊", "তোমার হাসি", "দেখলেই আমার মন ভালো হয়ে যায়"],
    ["⏳", "একদিনের অপেক্ষা", "একসাথে বসে খাওয়ার সেই দিনটার অপেক্ষায় আছি"],
    ["🤗", "তোমার কাছে", "আমি পুরোপুরি আমি হতে পারি"],
    ["😤", "তোমার রাগ", "কিউট! (যদিও আমি ভয় পাই 😅)"],
    ["💬", "তোমার কথা", "অল্প কথাতেও আমার মন ভরে যায়"],
    ["💞", "শুধু তুমি", "তুমি আছো, তাই সব সুন্দর"],
  ],
  () => {
    win();
    burst();
    unlock(2);
  },
);

/* ---------- ৫ জুলাই কাউন্টার ---------- */
const T0 = new Date("2026-07-05T11:00:00+06:00");
function tick() {
  const s = Math.max(0, ((Date.now() - T0) / 1000) | 0);
  $("#cd").innerHTML = [
    [(s / 86400) | 0, "দিন"],
    [((s / 3600) | 0) % 24, "ঘণ্টা"],
    [((s / 60) | 0) % 60, "মিনিট"],
    [s % 60, "সেকেন্ড"],
  ]
    .map(([n, l]) => `<div><b>${bn(n)}</b>${l}</div>`)
    .join("");
}
tick();
setInterval(tick, 1000);

/* ---------- স্বপ্নের সংসার ---------- */
deck(
  $("#kids"),
  [
    ["👦", "ফরহাদ", "নামটা তুমি স্বপ্নে দেখেছিলে ✨"],
    ["👧", "মুনসিয়া", "নাজ<b>মুন</b> + <b>সিয়া</b>ম = আমাদের মেয়ে 💞"],
  ],
  () => {
    win();
    burst();
    unlock(7);
  },
);

/* ---------- পেজ ৩: হার্ট ধরো গেম ---------- */
function game() {
  let sc = 0;
  $("#sc").textContent = bn(0);
  $("#arena").innerHTML = "";
  gt = setInterval(() => {
    const h = document.createElement("span");
    h.className = "h";
    h.textContent = ["💖", "💗", "💓", "💘"][(Math.random() * 4) | 0];
    h.style.left = Math.random() * 80 + 5 + "%";
    h.onpointerdown = (ev) => {
      h.remove();
      pop();
      burst(ev.clientX, ev.clientY, 8);
      $("#sc").textContent = bn(++sc);
      if (sc >= 10) {
        clearInterval(gt);
        win();
        burst();
        unlock(3);
      }
    };
    $("#arena").append(h);
    setTimeout(() => h.remove(), 4500);
  }, 550);
}

/* ---------- পেজ ৪: ভালোবাসা মাপার যন্ত্র ---------- */
$("#mb").onclick = (e) => {
  e.target.hidden = true;
  let v = 0;
  const i = setInterval(() => {
    v = v < 100 ? v + 5 : Math.floor(v * 1.25);
    pop();
    $("#mt").textContent = bn(v) + "%";
    $("#mf").style.width = Math.min(v, 100) + "%";
    if (v > 1e6) {
      clearInterval(i);
      $("#mt").textContent = "♾️%";
      $("#mm").textContent =
        "💥 যন্ত্র ভেঙে গেছে! এত ভালোবাসা মাপা যায় না! 😂";
      win();
      burst();
      unlock(4);
    }
  }, 90);
};

/* ---------- কুইজ ---------- */
// ফরম্যাট: [প্রশ্ন, সঠিক উত্তর, ভুল১, ভুল২, ভুল৩, ভুল হলে মজার কথা]
const Q = [
  [
    "জামাই তোমাকে প্রথম কোথায় দেখেছিল?",
    "কলেজের উদ্ভিদবিজ্ঞান ব্যবহারিক ক্লাসে 🌿",
    "লাইব্রেরিতে 📚",
    "কলেজের ক্যান্টিনে 🍵",
    "বাসের জানালায় 🚌",
    "ওই ব্যবহারিক ক্লাস থেকেই তো সব শুরু! 🌿💘",
  ],
  [
    "জামাইয়ের প্রিয় রং কোনটা?",
    "আকাশি নীল 🩵",
    "গোলাপি 🌸",
    "কালো 🖤",
    "লাল ❤️",
    "মাথা তুলে আকাশটা দেখো, ওটাই জামাইয়ের রং! 🩵",
  ],
  [
    "জামাইয়ের সবচেয়ে প্রিয় খাবার কোনটা?",
    "বউ নিজ হাতে ভালোবেসে যেটা বানিয়ে খাওয়ায় 🍳",
    "বিরিয়ানি 🍛",
    "চকলেট কেক 🍰",
    "ফুচকা 🥟",
    "জামাই সবই খায়, কিন্তু সবচেয়ে প্রিয় তোমার নিজ হাতের রান্না! 🍳💖",
  ],
  [
    "জামাই সবচেয়ে বেশি কী কী ভয় পায়?",
    "তিমি মাছ, হাঙর আর তোমার মন খারাপ 🐋🦈",
    "তেলাপোকা আর টিকটিকি 🪳",
    "ভূত আর অন্ধকার 👻",
    "পরীক্ষার রেজাল্ট 📝",
    "তিমি-হাঙরকে ভয় পায়, আর তোমার মন খারাপকে তো আরও বেশি! 🥺",
  ],
  [
    "জামাইয়ের সবচেয়ে বড় অভ্যাস কী?",
    "সবকিছু ভুলে যাওয়া 🙈",
    "রাত জেগে মুভি দেখা 🎬",
    "ঘণ্টার পর ঘণ্টা রিল দেখা 📱",
    "বারবার চুল ঠিক করা 💇",
    "সবকিছুই ভুলে যায়, শুধু তোমাকে ছাড়া! 🙈💖",
  ],
  [
    "অবসর পেলে জামাই কী করতে সবচেয়ে ভালোবাসে?",
    "ঘুম 😴",
    "ক্রিকেট খেলা 🏏",
    "রান্না করা 👨‍🍳",
    "ব্যায়াম করা 💪",
    "জামাইয়ের সবচেয়ে প্রিয় বন্ধু তো বালিশ! 😴",
  ],
  [
    "আমরা দুজন একে অপরকে আদর করে কী বলে ডাকি?",
    "পুদু 🦌",
    "জান 🐶",
    "বেবি 🍼",
    "হাবলু-হাবলি 🤪",
    "পুদু! এটাই তো আমাদের নাম, শুনতেই ভালো লাগে 🦌💕",
  ],
  [
    "মুনসিয়া নামটা কীভাবে এসেছে?",
    "নাজমুন + সিয়াম থেকে",
    "লটারি করে",
    "গুগল থেকে চুরি করে",
    "জামাই বাথরুমে বসে ঠিক করেছে",
    'নাজমুনের "মুন" আর সিয়ামের "সিয়া", এত সহজ! 😂',
  ],
];
let qi = 0,
  qs = 0;
function quiz() {
  const [q, ok, ...rest] = Q[qi],
    bad = rest.pop(),
    box = $("#qo");
  $("#qq").textContent = bn(qi + 1) + "/" + bn(Q.length) + ": " + q;
  $("#qf").textContent = "";
  box.innerHTML = "";
  [ok, ...rest]
    .map((t) => ({ t, ok: t == ok }))
    .sort(() => Math.random() - 0.5)
    .forEach((o) => {
      const b = document.createElement("button");
      b.className = "btn opt";
      b.textContent = o.t;
      b.onclick = (ev) => {
        $$("#qo .opt").forEach((x) => {
          x.disabled = true;
          if (x.textContent == ok) x.classList.add("ok");
        });
        if (o.ok) {
          qs++;
          win();
          burst(ev.clientX, ev.clientY, 14);
          $("#qf").textContent = "সঠিক! 🎉";
        } else {
          b.classList.add("bad");
          tone(200, 0, 0.3, "sawtooth", 0.08);
          $("#qf").textContent = bad;
        }
        setTimeout(() => (++qi < Q.length ? quiz() : endQuiz()), 1900);
      };
      box.append(b);
    });
}
function endQuiz() {
  $("#qo").innerHTML = "";
  $("#qq").textContent = "ফলাফল: " + bn(qs) + "/" + bn(Q.length) + " 🏆";
  $("#qf").textContent =
    qs == Q.length
      ? "তুমি জামাইয়ের ডক্টরেট ডিগ্রি পেলে 🎓💖"
      : qs >= 5
        ? "প্রায় পাস! আরও একটু মনোযোগ দিয়ে জামাইকে দেখো 😘"
        : "ফেল! শাস্তি: জামাইকে ১০টা হাগ 🤗";
  win();
  burst();
  unlock(5);
}

/* ---------- ইচ্ছেতালিকা ---------- */
const W = [
  ["🍽️", "একসাথে বসে ডিনার করা"],
  ["🎬", "পাশাপাশি বসে সিনেমা দেখা"],
  ["🌅", "একসাথে সূর্যাস্ত দেখা"],
  ["🚌", "অচেনা কোথাও ঘুরতে যাওয়া"],
  ["🏡", "আমাদের ছোট্ট একটা ঘর"],
  ["👨‍👩‍👧‍👦", "ফরহাদ আর মুনসিয়ার সংসার"],
];
let wn = 0;
W.forEach(([e, t]) => {
  const d = document.createElement("div");
  d.className = "wish";
  d.tabIndex = 0;
  d.innerHTML = `<i>⬜</i><span>${e} ${t}</span>`;
  d.onclick = (ev) => {
    if (d.classList.contains("on")) return;
    d.classList.add("on");
    d.firstChild.textContent = "✅";
    pop();
    burst(ev.clientX || innerWidth / 2, ev.clientY || 300, 12);
    if (++wn == W.length) {
      win();
      burst();
      unlock(8);
    }
  };
  d.onkeydown = (ev) => {
    if (ev.key == "Enter" || ev.key == " ") d.click();
  };
  $("#wish").append(d);
});

/* ---------- ভয়েস মেসেজ (voice.mp3 / voice.m4a ফাইল লাগবে) ---------- */
const au = $("#voice"),
  vb = $("#vb"),
  vOff = () => {
    hold = false;
    vb.textContent = "🎤 জামাইয়ের গলা শোনো";
  };
vb.onclick = () =>
  au.paused
    ? au
        .play()
        .catch(
          () => ($("#vm").textContent = "ভয়েস ফাইলটা এখনো যোগ করা হয়নি 😅"),
        )
    : au.pause();
au.onplay = () => {
  hold = true;
  vb.textContent = "⏸️ থামাও";
};
au.onpause = vOff;
au.onended = vOff;

/* ---------- পেজ ৫: চিঠি ---------- */
const L = `আমার পুদু বউ,

আজ কোনো বিশেষ দিন না। তবুও তোমাকে সারপ্রাইজ দিতে ইচ্ছে হলো, কারণ তুমি আমার প্রতিটা সাধারণ দিনকেই বিশেষ বানিয়ে দাও। 🌸

কলেজের উদ্ভিদবিজ্ঞান ব্যবহারিক ক্লাসে যেদিন তোমাকে প্রথম দেখেছিলাম, সেদিন থেকেই ভালো লেগে গিয়েছিল। 🌿 আর ৫ জুলাই তোমাকে প্রথম জড়িয়ে ধরার পর থেকে আমার পৃথিবীটা আরও সুন্দর হয়ে গেছে। 🤗

তোমার হাসি, তোমার রাগ, তোমার পাগলামি — সবকিছুই আমার প্রিয়।

আমি স্বপ্ন দেখি, একদিন ফরহাদ আর মুনসিয়াকে নিয়ে আমাদের ছোট্ট একটা সংসার হবে। তুমি শুধু আমার পাশে থেকো, আমিও সারাজীবন তোমার পাশেই থাকবো, ইনশাআল্লাহ। 💖

ইতি,
তোমার ডুডু (জামাই)
আরমান উদ্দিন সিয়াম 😘`;
function type() {
  const G = Intl.Segmenter
    ? [...new Intl.Segmenter("bn", { granularity: "grapheme" }).segment(L)].map(
        (s) => s.segment,
      )
    : [...L];
  let i = 0;
  $("#lt").textContent = "";
  tt = setInterval(() => {
    $("#lt").textContent = G.slice(0, ++i).join("");
    if (i % 4 == 0) tone(800 + Math.random() * 200, 0, 0.04, "square", 0.02);
    if (i >= G.length) {
      clearInterval(tt);
      win();
      unlock(9);
      $("#vwrap").hidden = false;
    }
  }, 30);
}

/* ---------- পেজ ৬: কুপন + হাগ ---------- */
deck(
  $("#coupons"),
  [
    ["🍦", "আরেকটা আইসক্রিম", "প্রথমবারের মতোই, শুধু এবার আরও মিষ্টি!"],
    ["🤗", "ইমোজি হাগ", "যতবার চাইবে, ততবার ফ্রি"],
    ["📹", "কলে এক্সট্রা ১০ মিনিট", 'রোজকার ভিডিও কলের পর "আর একটু" কুপন'],
    ["📒", "বাকির খাতা", "ফুড ডেট + মুভি ডেট বাকি আছে, টাকা জমলেই শোধ 😜"],
    ["🫶", "মন খারাপের কুপন", "কিছু বলতে চাইলে আমি শুধু শুনবো"],
    ["🙏", "ফ্রি সরি", "১টা রাগ ভাঙানোর সুযোগ"],
  ],
  () => {
    win();
    burst();
  },
);
$("#hug").onclick = () => {
  if ($(".mega")) return;
  win();
  [392, 523, 659].forEach((f, i) => tone(f, i * 0.05, 1.4, "sine", 0.1));
  burst(innerWidth / 2, innerHeight / 2, 60);
  const m = document.createElement("div");
  m.className = "mega";
  m.innerHTML = "🤗<small>জামাইও তোমাকে জড়িয়ে ধরলো 💖</small>";
  document.body.append(m);
  setTimeout(() => m.remove(), 3000);
};
