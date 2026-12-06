(() => {
  const defaults = ["English", "Hindi", "Mathematics", "Science", "Social Science"];
  const STORAGE_KEY = "scorepilot-class-x-v1";
  const subjectsEl = document.getElementById("subjects");
  const template = document.getElementById("subjectTemplate");
  let subjects = defaults.map(name => ({name, board:"", internal:""}));

  const numberOrNull = value => value === "" ? null : Number(value);
  const valid = (value, max) => value !== null && Number.isFinite(value) && value >= 0 && value <= max;
  const fmt = value => Number.isInteger(value) ? String(value) : value.toFixed(1);

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(subjects)); } catch (_) {}
  }
  function load() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (Array.isArray(parsed) && parsed.length) {
        subjects = parsed.filter(s => s && typeof s.name === "string").map(s => ({
          name: s.name.slice(0,32), board: String(s.board ?? ""), internal: String(s.internal ?? "")
        }));
      }
    } catch (_) {}
  }
  function render() {
    subjectsEl.innerHTML = "";
    subjects.forEach((subject, index) => {
      const node = template.content.firstElementChild.cloneNode(true);
      const name = node.querySelector(".subject-name");
      const board = node.querySelector(".board-mark");
      const internal = node.querySelector(".internal-mark");
      name.value = subject.name;
      board.value = subject.board;
      internal.value = subject.internal;
      name.addEventListener("input", () => { subjects[index].name = name.value; save(); });
      board.addEventListener("input", () => { subjects[index].board = board.value; update(); save(); });
      internal.addEventListener("input", () => { subjects[index].internal = internal.value; update(); save(); });
      node.querySelector(".remove-subject").addEventListener("click", () => {
        if (subjects.length <= 1) return;
        subjects.splice(index, 1); render(); save();
      });
      subjectsEl.appendChild(node);
    });
    update();
  }
  function update() {
    let total = 0, complete = 0, invalidCount = 0;
    [...subjectsEl.children].forEach((row, i) => {
      const b = numberOrNull(subjects[i].board), n = numberOrNull(subjects[i].internal);
      const bOk = subjects[i].board === "" || valid(b,80);
      const nOk = subjects[i].internal === "" || valid(n,20);
      row.querySelector(".board-mark").classList.toggle("invalid", !bOk);
      row.querySelector(".internal-mark").classList.toggle("invalid", !nOk);
      if (!bOk || !nOk) invalidCount++;
      const both = bOk && nOk && b !== null && n !== null;
      const cell = row.querySelector(".subject-total");
      cell.textContent = both ? fmt(b+n) : "—";
      if (both) { total += b+n; complete++; }
    });
    const count = subjects.length, max = count*100;
    const percentage = count ? total/max*100 : 0;
    document.getElementById("percentage").innerHTML = (complete ? percentage.toFixed(1) : "—") + '<span>%</span>';
    document.getElementById("totalMarks").innerHTML = `${fmt(total)} <small>/ ${max}</small>`;
    document.getElementById("averageMarks").innerHTML = `${count ? (total/count).toFixed(1) : "0"}<small>/ 100</small>`;
    document.getElementById("subjectCount").textContent = count;
    const remaining = count-complete;
    document.getElementById("scoreLine").textContent = invalidCount ? "Check marks outside the allowed range" :
      complete === count ? `${complete} of ${count} subjects entered` : `${complete} of ${count} subjects fully entered`;
    const target = Number(document.getElementById("targetInput").value);
    const targetBox = document.getElementById("targetResult");
    if (!Number.isFinite(target) || target < 0 || target > 100) {
      targetBox.textContent = "Enter a target between 0 and 100%."; 
    } else if (invalidCount) {
      targetBox.textContent = "Correct the highlighted marks to calculate your target.";
    } else {
      const required = target/100*max-total;
      if (remaining === 0) {
        targetBox.textContent = required <= 0 ? `You have reached your ${target}% target (or better).` : `You are ${fmt(required)} marks short of your ${target}% target.`;
      } else if (required <= 0) {
        targetBox.textContent = `Your entered marks already put you on track for ${target}%.`;
      } else if (required > remaining*100) {
        targetBox.textContent = `A ${target}% aggregate is no longer mathematically possible with the remaining ${remaining} subject(s).`;
      } else {
        targetBox.textContent = `You need ${fmt(required)} marks across ${remaining} remaining subject(s) — an average of ${fmt(required/remaining)} / 100 per subject.`;
      }
    }
    document.getElementById("fiveMarkImpact").textContent = (5/count).toFixed(1);
  }

  const HINT_DEFAULT = "Enter whole or decimal marks. Board marks must be 0–80 and internal marks 0–20.";
  let hintTimer = null;
  function flashHint(text) {
    const hint = document.getElementById("marksHint");
    hint.textContent = text;
    if (hintTimer) clearTimeout(hintTimer);
    hintTimer = setTimeout(() => { hint.textContent = HINT_DEFAULT; }, 4000);
  }

  document.getElementById("copyAllBtn").addEventListener("click", () => {
    const first = subjects[0];
    if (first.board === "" && first.internal === "") {
      flashHint("Enter marks in the first subject first, then use Copy to all.");
      return;
    }
    subjects.forEach(s => { s.board = first.board; s.internal = first.internal; });
    render(); save();
  });
  document.getElementById("addSubjectBtn").addEventListener("click", () => {
    subjects.push({name:`Subject ${subjects.length+1}`,board:"",internal:""});
    render(); save();
  });
  document.getElementById("targetInput").addEventListener("input", update);
  document.getElementById("resetBtn").addEventListener("click", () => {
    if (!confirm("Reset all subjects and marks to the default five subjects?")) return;
    subjects = defaults.map(name => ({name,board:"",internal:""}));
    try { localStorage.removeItem(STORAGE_KEY); } catch (_) {}
    render();
  });
  load();
  render();
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
  }
})();