/* =========================================================
   0xMarvul // Command Center (v3)
   ========================================================= */
(function () {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- Constellation background ---------- */
  const canvas = $("#bgCanvas");
  if (canvas && !reduce) {
    const ctx = canvas.getContext("2d");
    let w, h, nodes = [], mouse = { x: -9999, y: -9999 };
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * DPR; canvas.height = h * DPR; ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const count = Math.min(95, Math.round((w * h) / 16000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
      }));
    };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    window.addEventListener("mouseleave", () => { mouse.x = -9999; mouse.y = -9999; });

    const LINK = 132, LINKM = 168;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;
      }
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
          if (d < LINK) {
            ctx.strokeStyle = `rgba(0,217,255,${(1 - d / LINK) * 0.16})`;
            ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
        if (md < LINKM) {
          ctx.strokeStyle = `rgba(0,217,255,${(1 - md / LINKM) * 0.4})`;
          ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = md < LINKM ? "rgba(0,217,255,0.9)" : "rgba(120,160,190,0.5)";
        ctx.beginPath(); ctx.arc(a.x, a.y, md < LINKM ? 2.4 : 1.6, 0, Math.PI * 2); ctx.fill();
      }
      requestAnimationFrame(draw);
    };
    draw();
  }

  /* ---------- Cursor glow ---------- */
  const glow = $(".cursor-glow");
  if (glow && window.matchMedia("(pointer:fine)").matches && !reduce) {
    window.addEventListener("mousemove", (e) => { glow.style.opacity = "1"; glow.style.left = e.clientX + "px"; glow.style.top = e.clientY + "px"; });
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = $$(".reveal");
  if (reduce) reveals.forEach((el) => el.classList.add("in"));
  else {
    const io = new IntersectionObserver((ents) => {
      ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    reveals.forEach((el) => io.observe(el));
  }

  /* ---------- Typed role ---------- */
  const typedEl = $("#typed");
  const roles = ["Bug Bounty Hunter", "Penetration Tester", "Web & API Pentester", "Ethical Hacker"];
  if (typedEl && !reduce) {
    let ri = 0, ci = 0, del = false;
    const tick = () => {
      const word = roles[ri];
      typedEl.textContent = word.slice(0, ci);
      if (!del && ci < word.length) { ci++; setTimeout(tick, 70); }
      else if (!del && ci === word.length) { del = true; setTimeout(tick, 1500); }
      else if (del && ci > 0) { ci--; setTimeout(tick, 34); }
      else { del = false; ri = (ri + 1) % roles.length; setTimeout(tick, 350); }
    };
    tick();
  } else if (typedEl) typedEl.textContent = roles[0];

  /* ---------- Counters ---------- */
  const counters = $$("[data-count]");
  const animateCount = (el) => {
    const target = parseInt(el.getAttribute("data-count"), 10);
    const suffix = el.getAttribute("data-suffix") || "";
    if (reduce) { el.textContent = target + suffix; return; }
    const dur = 1300, start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + (p === 1 ? suffix : "");
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if (counters.length) {
    const co = new IntersectionObserver((ents) => {
      ents.forEach((en) => { if (en.isIntersecting) { animateCount(en.target); co.unobserve(en.target); } });
    }, { threshold: 0.5 });
    counters.forEach((c) => co.observe(c));
  }

  /* ---------- Active nav + mobile toggle ---------- */
  const navMap = {};
  $$(".side-nav a").forEach((a) => { navMap[a.getAttribute("href").slice(1)] = a; });
  const spy = new IntersectionObserver((ents) => {
    ents.forEach((en) => {
      if (en.isIntersecting) {
        Object.values(navMap).forEach((a) => a && a.classList.remove("active"));
        const a = navMap[en.target.id]; if (a) a.classList.add("active");
      }
    });
  }, { threshold: 0.2, rootMargin: "-20% 0px -60% 0px" });
  $$("section[id]").forEach((s) => spy.observe(s));

  const navToggle = $("#navToggle");
  if (navToggle) navToggle.addEventListener("click", () => document.body.classList.toggle("nav-open"));
  $$(".side-nav a, .id-actions a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("nav-open")));

  /* ---------- Writeup reading modal ---------- */
  const wuModal = $("#wuModal"), wuBody = $("#wuBody"), wuClose = $("#wuClose");
  const closeWu = () => { if (!wuModal) return; wuModal.hidden = true; wuBody.innerHTML = ""; document.body.style.overflow = ""; };
  if (wuModal && wuBody) {
    const openWu = (id) => {
      const full = $("#wu-full-" + id); if (!full) return;
      wuBody.innerHTML = full.innerHTML; wuModal.hidden = false; document.body.style.overflow = "hidden"; wuModal.scrollTop = 0;
    };
    $$(".wu-card").forEach((c) => c.addEventListener("click", () => openWu(c.getAttribute("data-wu"))));
    if (wuClose) wuClose.addEventListener("click", closeWu);
    $$("[data-close]", wuModal).forEach((el) => el.addEventListener("click", closeWu));
  }

  /* ---------- Interactive terminal (overlay) ---------- */
  const termOverlay = $("#termOverlay"), termBody = $("#terminalBody"), termOut = $("#termOutput"),
        termForm = $("#termForm"), termInput = $("#termInput"), termLaunch = $("#termLaunch"), termClose = $("#termClose");
  let openTerm = () => {}, closeTerm = () => {};

  if (termOverlay && termBody && termOut && termForm && termInput) {
    let booted = false;
    const P = '<span class="t-prompt">marwan@0xmarvul</span><span class="t-dim">:</span><span class="t-key">~</span><span class="t-dim">$</span>';
    const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const scrollB = () => { termBody.scrollTop = termBody.scrollHeight; };
    const println = (html = "") => { termOut.insertAdjacentHTML("beforeend", html + "\n"); scrollB(); };
    const goto = (sel) => { closeTerm(); const el = $(sel); if (el) setTimeout(() => el.scrollIntoView({ behavior: reduce ? "auto" : "smooth" }), 80); };

    const boot = [
      `${P} <span class="t-cmd">whoami</span>`, "marwan_khodair", "",
      `${P} <span class="t-cmd">cat profile.json</span>`, "{",
      '  <span class="t-key">"handle"</span>:    <span class="t-str">"0xMarvul"</span>,',
      '  <span class="t-key">"focus"</span>:     [<span class="t-str">"Web"</span>, <span class="t-str">"API"</span>, <span class="t-str">"Android"</span>],',
      '  <span class="t-key">"platforms"</span>: [<span class="t-str">"HackerOne"</span>, <span class="t-str">"Intigriti"</span>],',
      '  <span class="t-key">"accepted"</span>:  <span class="t-str">"70+"</span>', "}", "",
      `<span class="t-ok">[+]</span> 70+ vulnerabilities accepted &middot; Top 5 on Yahoo`,
      `<span class="t-dim">type</span> <span class="t-cmd">help</span> <span class="t-dim">to explore &middot;</span> <span class="t-cmd">exit</span> <span class="t-dim">to close</span>`,
    ];

    const commands = {
      help: () => println([
        "available commands:",
        '  <span class="t-cmd">whoami</span>      who is 0xMarvul',
        '  <span class="t-cmd">about</span>       background and focus',
        '  <span class="t-cmd">skills</span>      tools and domains',
        '  <span class="t-cmd">writeups</span>    jump to the writeups',
        '  <span class="t-cmd">experience</span>  work history',
        '  <span class="t-cmd">projects</span>    things I built',
        '  <span class="t-cmd">contact</span>     how to reach me',
        '  <span class="t-cmd">social</span>      github / linkedin / x',
        '  <span class="t-cmd">clear</span>       clear the screen',
        '  <span class="t-cmd">exit</span>        close the terminal',
      ].join("\n")),
      whoami: () => println("marwan_khodair &mdash; penetration tester and bug bounty hunter. 70+ accepted, top 5 on Yahoo."),
      about: () => { println('<span class="t-ok">&rarr;</span> opening About'); goto("#about"); },
      experience: () => { println('<span class="t-ok">&rarr;</span> opening Experience'); goto("#experience"); },
      writeups: () => { println('<span class="t-ok">&rarr;</span> 6 writeups &mdash; opening'); goto("#writeups"); },
      projects: () => { println('<span class="t-ok">&rarr;</span> opening Projects'); goto("#projects"); },
      skills: () => println([
        "web / api / android security",
        '  <span class="t-str">tools</span>    Burp Suite, Nmap, Metasploit, FFUF, sqlmap, Subfinder, Amass',
        '  <span class="t-str">domains</span>  IDOR/BOLA, SSRF, XSS, SQLi, JWT, auth bypass, business logic',
        '  <span class="t-str">langs</span>    Python, C++',
      ].join("\n")),
      contact: () => { println('<span class="t-ok">[+]</span> email: <a href="mailto:marwankhodair0@gmail.com">marwankhodair0@gmail.com</a>'); goto("#contact"); },
      social: () => println([
        '  github    <a href="https://github.com/0xmarvul" target="_blank" rel="noopener">github.com/0xmarvul</a>',
        '  linkedin  <a href="https://linkedin.com/in/marwan-khodair" target="_blank" rel="noopener">linkedin.com/in/marwan-khodair</a>',
        '  x         <a href="https://x.com/0xmarvul" target="_blank" rel="noopener">x.com/0xmarvul</a>',
      ].join("\n")),
      github: () => commands.social(), linkedin: () => commands.social(),
      ls: () => println('<span class="t-key">about</span>  <span class="t-key">experience</span>  <span class="t-key">writeups</span>  <span class="t-key">projects</span>  <span class="t-key">skills</span>  <span class="t-key">contact</span>'),
      clear: () => { termOut.innerHTML = ""; },
      exit: () => closeTerm(),
      sudo: () => println('<span class="t-err">marwan is not in the sudoers file.</span> This incident will be reported. <span class="t-dim">(nice try)</span>'),
      hire: () => println('<span class="t-ok">[+]</span> excellent decision. run <span class="t-cmd">contact</span> &mdash; the fastest route is email.'),
      hireme: () => commands.hire(),
      cat: (a) => println(a[0] === "flag.txt" ? '<span class="t-str">flag{th3_r3al_fl4g_was_th3_bugs_we_f0und_along_the_way}</span>' : "usage: cat &lt;file&gt;"),
    };

    const runCommand = (raw) => {
      const cmd = raw.trim();
      println(`${P} <span class="t-cmd">${esc(cmd)}</span>`);
      if (!cmd) return;
      const parts = cmd.split(/\s+/), name = parts[0].toLowerCase(), fn = commands[name];
      if (fn) fn(parts.slice(1), cmd);
      else println(`<span class="t-err">command not found:</span> ${esc(name)} &mdash; type <span class="t-cmd">help</span>`);
    };

    const startBoot = () => {
      if (reduce) { termOut.innerHTML = boot.join("\n") + "\n"; termForm.hidden = false; termInput.focus(); return; }
      let i = 0;
      const step = () => {
        if (i >= boot.length) { termForm.hidden = false; termInput.focus(); scrollB(); return; }
        println(boot[i]); const line = boot[i]; i++;
        setTimeout(step, line.includes("t-cmd") ? 300 : 110);
      };
      step();
    };
    closeTerm = () => { termOverlay.hidden = true; document.body.style.overflow = ""; };
    openTerm = () => {
      termOverlay.hidden = false; document.body.style.overflow = "hidden";
      if (!booted) { booted = true; startBoot(); } else setTimeout(() => termInput.focus(), 40);
    };

    const hist = []; let hi = 0;
    termForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const v = termInput.value; if (v.trim()) { hist.push(v); hi = hist.length; }
      runCommand(v); termInput.value = "";
    });
    termInput.addEventListener("keydown", (e) => {
      if (e.key === "ArrowUp") { e.preventDefault(); if (hi > 0) { hi--; termInput.value = hist[hi] || ""; } }
      else if (e.key === "ArrowDown") { e.preventDefault(); if (hi < hist.length) { hi++; termInput.value = hist[hi] || ""; } }
      else if (e.key.toLowerCase() === "l" && e.ctrlKey) { e.preventDefault(); termOut.innerHTML = ""; }
    });
    termBody.addEventListener("click", () => { if (!termForm.hidden) termInput.focus(); });
    $$("[data-term-close]", termOverlay).forEach((el) => el.addEventListener("click", closeTerm));
    if (termClose) termClose.addEventListener("click", closeTerm);
    if (termLaunch) termLaunch.addEventListener("click", openTerm);
  }

  /* ---------- Global ESC ---------- */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (wuModal && !wuModal.hidden) closeWu();
      else if (termOverlay && !termOverlay.hidden) closeTerm();
    }
  });
})();
