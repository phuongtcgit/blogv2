/**
 * Shared interactive exam runner for Grade 3 Semester 1 (Kết nối tri thức).
 * Expects `window.EXAM_CONFIG = { storageKey, subjectLabel, theme, exams }` before loading.
 */
(() => {
  const cfg = window.EXAM_CONFIG;
  if (!cfg || !cfg.exams) return;

  const THEMES = {
    sky: {
      iconBg: 'bg-sky-500',
      titleText: 'text-sky-900',
      headerBorder: 'border-sky-100',
      tabActive: 'bg-sky-600 text-white shadow-sm',
      cardBorder: 'border-sky-200',
      badge: 'bg-sky-100 text-sky-800',
      section: 'text-sky-800',
      progress: 'text-sky-700',
    },
    indigo: {
      iconBg: 'bg-indigo-500',
      titleText: 'text-indigo-900',
      headerBorder: 'border-indigo-100',
      tabActive: 'bg-indigo-600 text-white shadow-sm',
      cardBorder: 'border-indigo-200',
      badge: 'bg-indigo-100 text-indigo-800',
      section: 'text-indigo-800',
      progress: 'text-indigo-700',
    },
    rose: {
      iconBg: 'bg-rose-500',
      titleText: 'text-rose-900',
      headerBorder: 'border-rose-100',
      tabActive: 'bg-rose-600 text-white shadow-sm',
      cardBorder: 'border-rose-200',
      badge: 'bg-rose-100 text-rose-800',
      section: 'text-rose-800',
      progress: 'text-rose-700',
    },
    emerald: {
      iconBg: 'bg-emerald-500',
      titleText: 'text-emerald-900',
      headerBorder: 'border-emerald-100',
      tabActive: 'bg-emerald-600 text-white shadow-sm',
      cardBorder: 'border-emerald-200',
      badge: 'bg-emerald-100 text-emerald-800',
      section: 'text-emerald-800',
      progress: 'text-emerald-700',
    },
    violet: {
      iconBg: 'bg-violet-500',
      titleText: 'text-violet-900',
      headerBorder: 'border-violet-100',
      tabActive: 'bg-violet-600 text-white shadow-sm',
      cardBorder: 'border-violet-200',
      badge: 'bg-violet-100 text-violet-800',
      section: 'text-violet-800',
      progress: 'text-violet-700',
    },
    amber: {
      iconBg: 'bg-amber-500',
      titleText: 'text-amber-900',
      headerBorder: 'border-amber-100',
      tabActive: 'bg-amber-600 text-white shadow-sm',
      cardBorder: 'border-amber-200',
      badge: 'bg-amber-100 text-amber-800',
      section: 'text-amber-800',
      progress: 'text-amber-700',
    },
  };

  const T = THEMES[cfg.theme] || THEMES.sky;
  const EXAMS = cfg.exams;
  const EXAM_IDS = Object.keys(EXAMS).map(Number).sort((a, b) => a - b);

  let currentExamId = EXAM_IDS[0];
  let isLargeText = false;
  const state = {};
  EXAM_IDS.forEach((id) => {
    state[id] = { answers: {}, submitted: false, essayScores: {} };
  });

  let savedBest = {};
  EXAM_IDS.forEach((id) => { savedBest[id] = null; });
  try {
    const raw = localStorage.getItem(cfg.storageKey);
    if (raw) savedBest = { ...savedBest, ...JSON.parse(raw) };
  } catch (e) {}

  function saveBest(examId, score) {
    if (savedBest[examId] === null || score > savedBest[examId]) {
      savedBest[examId] = score;
      try {
        localStorage.setItem(cfg.storageKey, JSON.stringify(savedBest));
      } catch (e) {}
    }
    renderTabs();
  }

  function renderTabs() {
    const container = document.getElementById('examTabsContainer');
    container.innerHTML = '';
    let totalStars = 0;

    EXAM_IDS.forEach((id) => {
      const s = savedBest[id];
      if (s !== null && s !== undefined) totalStars += Math.round(s);

      const active = id === currentExamId;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = active
        ? `shrink-0 px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm transition cursor-pointer flex items-center gap-1.5 ${T.tabActive}`
        : 'shrink-0 px-3.5 py-2 rounded-xl font-bold text-xs sm:text-sm transition cursor-pointer flex items-center gap-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200';

      const badgeText = s !== null && s !== undefined ? `${s.toFixed(1)}đ` : 'Chưa làm';
      const badgeCls = active ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-600';
      btn.innerHTML = `<span>📝 Đề ${id}</span><span class="text-xs px-2 py-0.5 rounded-full ${badgeCls}">${badgeText}</span>`;
      btn.addEventListener('click', () => switchTab(id));
      container.appendChild(btn);
    });

    document.getElementById('totalStarsDisplay').textContent = `${totalStars} sao`;
  }

  function renderExam() {
    const exam = EXAMS[currentExamId];
    const st = state[currentExamId];
    const container = document.getElementById('examContainer');
    container.innerHTML = '';

    const titleCard = document.createElement('div');
    titleCard.className = `bg-white rounded-2xl p-5 border ${T.cardBorder} shadow-sm flex flex-wrap items-center justify-between gap-2`;
    titleCard.innerHTML = `
      <div>
        <h2 class="text-xl sm:text-2xl font-extrabold ${T.titleText}">${exam.title}</h2>
        <p class="text-sm text-slate-500 mt-0.5">${exam.subtitle}</p>
      </div>
      <span class="px-3 py-1 rounded-full ${T.badge} text-xs font-bold">Tổng: 10 điểm</span>
    `;
    container.appendChild(titleCard);

    exam.questions.forEach((q) => {
      if (q.section) {
        const sec = document.createElement('div');
        sec.className = `pt-2 pb-1 text-base sm:text-lg font-extrabold ${T.section} uppercase tracking-wide`;
        sec.textContent = q.section;
        container.appendChild(sec);
      }

      const card = document.createElement('div');
      card.className = 'bg-white rounded-2xl p-5 sm:p-6 border border-slate-200 shadow-sm';
      card.id = `card_${q.id}`;

      const header = document.createElement('div');
      header.className = 'flex items-start justify-between gap-3 mb-4';
      header.innerHTML = `
        <div class="q-title font-bold text-slate-900 text-base sm:text-lg leading-snug">
          <span class="inline-block px-2.5 py-0.5 rounded-lg ${T.badge} text-sm font-extrabold mr-1.5">Câu ${q.num}</span>
          ${q.text}
        </div>
        <span class="shrink-0 text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600">${q.points} điểm</span>
      `;
      card.appendChild(header);

      if (q.mediaHtml) {
        const mediaDiv = document.createElement('div');
        mediaDiv.className = 'mb-4';
        mediaDiv.innerHTML = q.mediaHtml;
        card.appendChild(mediaDiv);
      }

      const body = document.createElement('div');
      if (q.type === 'mcq') renderMCQ(body, q, st);
      else if (q.type === 'match') renderMatch(body, q, st);
      else if (q.type === 'tf') renderTF(body, q, st);
      else if (q.type === 'order') renderOrder(body, q, st);
      else if (q.type === 'fill') renderFill(body, q, st);
      else if (q.type === 'checkbox') renderCheckbox(body, q, st);
      else if (q.type === 'essay') renderEssay(body, q, st);

      card.appendChild(body);

      if (st.submitted && q.type !== 'essay') {
        const res = evaluateQuestion(q, st);
        const fb = document.createElement('div');
        fb.className = `mt-4 p-3.5 rounded-xl text-sm font-medium border ${
          res.full
            ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
            : res.earned > 0
            ? 'bg-amber-50 border-amber-200 text-amber-900'
            : 'bg-rose-50 border-rose-200 text-rose-900'
        }`;
        fb.innerHTML = `
          <div class="font-bold mb-0.5">${res.full ? '✅ Chính xác!' : res.earned > 0 ? `⚠️ Đúng một phần (+${res.earned}đ)` : '❌ Chưa đúng'} (${res.earned}/${q.points} điểm)</div>
          <div>${q.explain}</div>
        `;
        card.appendChild(fb);
      }

      container.appendChild(card);
    });

    updateProgress();
    updateScoreBanner();
  }

  function renderMCQ(body, q, st) {
    const list = document.createElement('div');
    list.className = 'space-y-2.5';
    const chosen = st.answers[q.id];

    q.options.forEach((opt) => {
      const isSelected = chosen === opt.key;
      let cls = 'option-card w-full text-left p-3.5 rounded-xl border-2 flex items-start gap-3 cursor-pointer ';
      if (st.submitted) {
        cls += 'locked ';
        if (opt.key === q.answer) {
          cls += 'border-emerald-500 bg-emerald-50 text-emerald-950';
        } else if (isSelected && opt.key !== q.answer) {
          cls += 'border-rose-400 bg-rose-50 text-rose-950';
        } else {
          cls += 'border-slate-200 bg-slate-50/50 text-slate-500';
        }
      } else {
        cls += isSelected
          ? 'border-sky-500 bg-sky-50 text-sky-950 shadow-sm'
          : 'border-slate-200 bg-white text-slate-800';
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = cls;
      btn.disabled = st.submitted;
      btn.innerHTML = `
        <span class="w-7 h-7 rounded-lg shrink-0 flex items-center justify-center font-extrabold text-sm ${
          isSelected ? 'bg-sky-600 text-white' : 'bg-slate-100 text-slate-700'
        }">${opt.key}</span>
        <span class="opt-text font-medium pt-0.5">${opt.text}</span>
      `;
      btn.addEventListener('click', () => {
        if (st.submitted) return;
        st.answers[q.id] = opt.key;
        renderExam();
      });
      list.appendChild(btn);
    });
    body.appendChild(list);
  }

  function renderMatch(body, q, st) {
    const current = st.answers[q.id] || {};
    const wrapper = document.createElement('div');
    wrapper.className = 'space-y-3';

    q.leftItems.forEach((left) => {
      const row = document.createElement('div');
      const val = current[left.id] || '';
      const isCorrect = st.submitted && val === q.answer[left.id];
      const isWrong = st.submitted && val !== q.answer[left.id];

      row.className = `p-3 rounded-xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
        isCorrect ? 'border-emerald-400 bg-emerald-50' :
        isWrong ? 'border-rose-300 bg-rose-50' : 'border-slate-200 bg-slate-50/60'
      }`;

      const label = document.createElement('div');
      label.className = 'opt-text font-bold text-slate-800 sm:w-2/5';
      label.textContent = left.label;

      const sel = document.createElement('select');
      sel.disabled = st.submitted;
      sel.className = 'sm:w-3/5 p-2.5 rounded-xl border border-slate-300 bg-white text-sm sm:text-base font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400';
      sel.innerHTML = '<option value="">-- Chọn đáp án phù hợp --</option>' +
        q.rightItems.map((r) => `<option value="${r.id}" ${val === r.id ? 'selected' : ''}>${r.label}</option>`).join('');

      sel.addEventListener('change', (e) => {
        if (!st.answers[q.id]) st.answers[q.id] = {};
        st.answers[q.id][left.id] = e.target.value;
        updateProgress();
      });

      row.appendChild(label);
      row.appendChild(sel);
      wrapper.appendChild(row);
    });
    body.appendChild(wrapper);
  }

  function renderTF(body, q, st) {
    const current = st.answers[q.id] || {};
    const wrapper = document.createElement('div');
    wrapper.className = 'space-y-2.5';

    q.items.forEach((item) => {
      const val = current[item.id] || '';
      const isCorrect = st.submitted && val === item.answer;
      const isWrong = st.submitted && val !== item.answer;

      const row = document.createElement('div');
      row.className = `p-3.5 rounded-xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        isCorrect ? 'border-emerald-400 bg-emerald-50' :
        isWrong ? 'border-rose-300 bg-rose-50' : 'border-slate-200 bg-white'
      }`;

      const textDiv = document.createElement('div');
      textDiv.className = 'opt-text font-medium text-slate-800';
      textDiv.textContent = item.text;

      const btnGroup = document.createElement('div');
      btnGroup.className = 'flex gap-2 shrink-0';
      ['Đ', 'S'].forEach((choice) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.disabled = st.submitted;
        const active = val === choice;
        btn.className = `px-4 py-2 rounded-xl font-extrabold text-sm border-2 transition cursor-pointer ${
          active
            ? (choice === 'Đ' ? 'bg-sky-600 border-sky-600 text-white' : 'bg-amber-500 border-amber-500 text-white')
            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
        }`;
        btn.textContent = choice === 'Đ' ? 'Đúng (Đ)' : 'Sai (S)';
        btn.addEventListener('click', () => {
          if (!st.answers[q.id]) st.answers[q.id] = {};
          st.answers[q.id][item.id] = choice;
          renderExam();
        });
        btnGroup.appendChild(btn);
      });

      row.appendChild(textDiv);
      row.appendChild(btnGroup);
      wrapper.appendChild(row);
    });
    body.appendChild(wrapper);
  }

  function renderOrder(body, q, st) {
    const current = st.answers[q.id] || {};
    const wrapper = document.createElement('div');
    wrapper.className = 'space-y-2.5';
    const orderChoices = q.items.map((_, idx) => String(idx + 1));

    q.items.forEach((item) => {
      const val = current[item.id] || '';
      const isCorrect = st.submitted && val === item.answer;
      const isWrong = st.submitted && val !== item.answer;

      const row = document.createElement('div');
      row.className = `p-3.5 rounded-xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        isCorrect ? 'border-emerald-400 bg-emerald-50' :
        isWrong ? 'border-rose-300 bg-rose-50' : 'border-slate-200 bg-white'
      }`;

      const textDiv = document.createElement('div');
      textDiv.className = 'opt-text font-medium text-slate-800';
      textDiv.textContent = item.text;

      const btnGroup = document.createElement('div');
      btnGroup.className = 'flex gap-1.5 shrink-0';
      orderChoices.forEach((num) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.disabled = st.submitted;
        const active = val === num;
        btn.className = `w-10 h-10 rounded-xl font-extrabold text-base border-2 transition cursor-pointer ${
          active
            ? 'bg-sky-600 border-sky-600 text-white'
            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
        }`;
        btn.textContent = num;
        btn.addEventListener('click', () => {
          if (!st.answers[q.id]) st.answers[q.id] = {};
          st.answers[q.id][item.id] = num;
          renderExam();
        });
        btnGroup.appendChild(btn);
      });

      row.appendChild(textDiv);
      row.appendChild(btnGroup);
      wrapper.appendChild(row);
    });
    body.appendChild(wrapper);
  }

  function renderFill(body, q, st) {
    const current = st.answers[q.id] || {};
    const bank = document.createElement('div');
    bank.className = 'mb-4 p-3 rounded-xl bg-amber-50 border border-amber-200 flex flex-wrap items-center gap-2';
    bank.innerHTML = '<span class="text-xs font-extrabold uppercase text-amber-800 mr-1">Từ / Giá trị gợi ý:</span>' +
      q.wordBank.map((w) => `<span class="px-2.5 py-1 rounded-lg bg-white border border-amber-300 text-amber-900 text-sm font-bold">${w}</span>`).join('');
    body.appendChild(bank);

    const p = document.createElement('div');
    p.className = 'opt-text leading-loose text-slate-800 font-medium bg-slate-50 p-4 rounded-xl border border-slate-200 whitespace-pre-line';

    q.parts.forEach((part) => {
      if (typeof part === 'string') {
        p.appendChild(document.createTextNode(part));
      } else {
        const val = current[part.blankIndex] || '';
        const isCorrect = st.submitted && val === part.answer;
        const isWrong = st.submitted && val !== part.answer;

        const sel = document.createElement('select');
        sel.disabled = st.submitted;
        sel.className = `mx-1 px-2.5 py-1 rounded-lg border-2 font-bold text-sm sm:text-base focus:outline-none ${
          isCorrect ? 'border-emerald-500 bg-emerald-50 text-emerald-900' :
          isWrong ? 'border-rose-400 bg-rose-50 text-rose-900' :
          'border-sky-300 bg-white text-sky-900'
        }`;
        sel.innerHTML = '<option value="">(chọn)</option>' +
          q.wordBank.map((w) => `<option value="${w}" ${val === w ? 'selected' : ''}>${w}</option>`).join('');
        sel.addEventListener('change', (e) => {
          if (!st.answers[q.id]) st.answers[q.id] = {};
          st.answers[q.id][part.blankIndex] = e.target.value;
          updateProgress();
        });
        p.appendChild(sel);
      }
    });
    body.appendChild(p);
  }

  function renderCheckbox(body, q, st) {
    const current = st.answers[q.id] || {};
    const list = document.createElement('div');
    list.className = 'space-y-2';

    q.items.forEach((item) => {
      const checked = !!current[item.id];
      let cls = 'w-full text-left p-3.5 rounded-xl border-2 flex items-start gap-3 transition cursor-pointer ';
      if (st.submitted) {
        if (item.correct && checked) cls += 'border-emerald-500 bg-emerald-50 text-emerald-950';
        else if (item.correct && !checked) cls += 'border-amber-400 bg-amber-50 text-amber-950';
        else if (!item.correct && checked) cls += 'border-rose-400 bg-rose-50 text-rose-950';
        else cls += 'border-slate-200 bg-slate-50/50 text-slate-500';
      } else {
        cls += checked ? 'border-sky-500 bg-sky-50 text-sky-950' : 'border-slate-200 bg-white text-slate-800 hover:border-sky-300';
      }

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.disabled = st.submitted;
      btn.className = cls;
      btn.innerHTML = `
        <span class="w-6 h-6 rounded-md shrink-0 flex items-center justify-center border-2 font-extrabold text-sm mt-0.5 ${
          checked ? 'bg-sky-600 border-sky-600 text-white' : 'border-slate-300 bg-white text-transparent'
        }">✓</span>
        <span class="opt-text font-medium">${item.text}</span>
      `;
      btn.addEventListener('click', () => {
        if (!st.answers[q.id]) st.answers[q.id] = {};
        st.answers[q.id][item.id] = !checked;
        renderExam();
      });
      list.appendChild(btn);
    });
    body.appendChild(list);
  }

  function renderEssay(body, q, st) {
    const wrap = document.createElement('div');
    wrap.className = 'space-y-3';

    if (q.subPrompt) {
      const sp = document.createElement('div');
      sp.className = 'text-sm sm:text-base text-slate-600 whitespace-pre-line bg-slate-50 p-3.5 rounded-xl border border-slate-200 font-medium';
      sp.textContent = q.subPrompt;
      wrap.appendChild(sp);
    }

    const ta = document.createElement('textarea');
    ta.rows = 4;
    ta.placeholder = 'Con gõ câu trả lời vào đây (hoặc trả lời miệng cho ba/mẹ nghe rồi xem gợi ý đáp án bên dưới)...';
    ta.className = 'w-full p-3.5 rounded-xl border-2 border-slate-200 focus:border-sky-400 focus:outline-none text-sm sm:text-base text-slate-800';
    ta.value = st.answers[q.id] || '';
    ta.addEventListener('input', (e) => {
      st.answers[q.id] = e.target.value;
      updateProgress();
    });
    wrap.appendChild(ta);

    if (st.submitted) {
      const box = document.createElement('div');
      box.className = 'p-4 rounded-xl bg-sky-50 border border-sky-200 space-y-3';
      box.innerHTML = `
        <div class="font-bold text-sky-900 text-sm">💡 Đáp án gợi ý (Ba/mẹ hoặc con tự chấm điểm phần này):</div>
        <div class="text-sm sm:text-base text-slate-800 whitespace-pre-line font-medium">${q.sampleAnswer}</div>
      `;
      const scoreRow = document.createElement('div');
      scoreRow.className = 'flex flex-wrap items-center gap-2 pt-2 border-t border-sky-200/70';
      scoreRow.innerHTML = `<span class="text-xs font-bold text-sky-800 mr-1">Chấm điểm câu ${q.num}:</span>`;
      const currentEssayScore = st.essayScores[q.id] ?? 0;

      q.scoreSteps.forEach((sc) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold border transition cursor-pointer ${
          currentEssayScore === sc
            ? 'bg-emerald-600 border-emerald-600 text-white'
            : 'bg-white border-sky-300 text-sky-900 hover:bg-sky-100'
        }`;
        b.textContent = `${sc} đ`;
        b.addEventListener('click', () => {
          st.essayScores[q.id] = sc;
          const total = computeTotalScore(currentExamId);
          saveBest(currentExamId, total);
          renderExam();
        });
        scoreRow.appendChild(b);
      });
      box.appendChild(scoreRow);
      wrap.appendChild(box);
    }

    body.appendChild(wrap);
  }

  function evaluateQuestion(q, st) {
    const ans = st.answers[q.id];
    if (q.type === 'mcq') {
      const ok = ans === q.answer;
      return { earned: ok ? q.points : 0, full: ok };
    }
    if (q.type === 'match') {
      const cur = ans || {};
      const keys = Object.keys(q.answer);
      let hits = 0;
      keys.forEach((k) => { if (cur[k] === q.answer[k]) hits++; });
      const earned = Number(((hits / keys.length) * q.points).toFixed(2));
      return { earned, full: hits === keys.length };
    }
    if (q.type === 'tf' || q.type === 'order') {
      const cur = ans || {};
      let hits = 0;
      q.items.forEach((it) => { if (cur[it.id] === it.answer) hits++; });
      const earned = Number(((hits / q.items.length) * q.points).toFixed(2));
      return { earned, full: hits === q.items.length };
    }
    if (q.type === 'fill') {
      const cur = ans || {};
      const blanks = q.parts.filter((p) => typeof p === 'object');
      let hits = 0;
      blanks.forEach((b) => { if (cur[b.blankIndex] === b.answer) hits++; });
      const earned = Number(((hits / blanks.length) * q.points).toFixed(2));
      return { earned, full: hits === blanks.length };
    }
    if (q.type === 'checkbox') {
      const cur = ans || {};
      const correctCount = q.items.filter((it) => it.correct).length || 1;
      const step = q.points / correctCount;
      let score = 0;
      q.items.forEach((it) => {
        const checked = !!cur[it.id];
        if (it.correct && checked) score += step;
        if (!it.correct && checked) score -= step;
      });
      score = Number(Math.max(0, Math.min(q.points, score)).toFixed(2));
      return { earned: score, full: score >= q.points - 0.001 };
    }
    if (q.type === 'essay') {
      const sc = st.essayScores[q.id] ?? 0;
      return { earned: sc, full: sc === q.points };
    }
    return { earned: 0, full: false };
  }

  function computeTotalScore(examId) {
    const exam = EXAMS[examId];
    const st = state[examId];
    let total = 0;
    exam.questions.forEach((q) => {
      total += evaluateQuestion(q, st).earned;
    });
    return Number(total.toFixed(2));
  }

  function updateProgress() {
    const exam = EXAMS[currentExamId];
    const st = state[currentExamId];
    let answeredCount = 0;
    exam.questions.forEach((q) => {
      const a = st.answers[q.id];
      if (!a) return;
      if (typeof a === 'string' && a.trim().length > 0) answeredCount++;
      else if (typeof a === 'object' && Object.values(a).some((v) => v !== '' && v !== false)) answeredCount++;
    });
    document.getElementById('progressText').textContent = `Đã trả lời: ${answeredCount}/${exam.questions.length} câu`;
  }

  function updateScoreBanner() {
    const st = state[currentExamId];
    const exam = EXAMS[currentExamId];
    const hasEssay = exam.questions.some((q) => q.type === 'essay');
    const banner = document.getElementById('scoreBanner');
    if (!st.submitted) {
      banner.classList.add('hidden');
      return;
    }
    const total = computeTotalScore(currentExamId);
    banner.classList.remove('hidden', 'bg-emerald-50', 'border-emerald-300', 'text-emerald-950', 'bg-amber-50', 'border-amber-300', 'text-amber-950');

    if (total >= 8) {
      banner.classList.add('bg-emerald-50', 'border-emerald-300', 'text-emerald-950');
      document.getElementById('scoreFeedback').textContent = hasEssay
        ? `🎉 Xuất sắc! Con nắm kiến thức ${cfg.subjectLabel} rất vững (tự luận có thể bấm chấm thêm bên dưới).`
        : '🎉 Xuất sắc! Con đã hoàn thành rất tốt đề thi này!';
    } else {
      banner.classList.add('bg-amber-50', 'border-amber-300', 'text-amber-950');
      document.getElementById('scoreFeedback').textContent = hasEssay
        ? '💪 Cố lên! Con xem lại các câu màu đỏ và đừng quên tự chấm phần Tự luận bên dưới nhé.'
        : '💪 Cố lên! Con xem lại giải thích ở các câu màu đỏ rồi thử làm lại nhé.';
    }
    document.getElementById('scoreValue').textContent = `${total} / 10 điểm`;
  }

  function switchTab(id) {
    currentExamId = id;
    renderTabs();
    renderExam();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.getElementById('fontSizeBtn').addEventListener('click', () => {
    isLargeText = !isLargeText;
    document.body.classList.toggle('text-xl-mode', isLargeText);
    document.getElementById('fontSizeBtn').textContent = isLargeText ? '🔍 Cỡ chữ: Rất lớn' : '🔍 Cỡ chữ: Vừa';
  });

  document.getElementById('submitBtn').addEventListener('click', () => {
    const st = state[currentExamId];
    st.submitted = true;
    const total = computeTotalScore(currentExamId);
    saveBest(currentExamId, total);
    renderExam();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (total >= 7 && typeof confetti === 'function') {
      confetti({ particleCount: 90, spread: 70, origin: { y: 0.6 } });
    }
  });

  function resetCurrentExam() {
    state[currentExamId] = { answers: {}, submitted: false, essayScores: {} };
    renderExam();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.getElementById('resetBtn').addEventListener('click', resetCurrentExam);
  document.getElementById('resetTopBtn').addEventListener('click', resetCurrentExam);

  renderTabs();
  renderExam();
})();
