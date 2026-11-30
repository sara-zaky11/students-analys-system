function parseScore(value, label) {
  if (value === null || value === undefined || String(value).trim() === "") {
    throw new Error(`${label} فارغ. من فضلك أدخل قيمة.`);
  }
  const num = Number(value);
  if (Number.isNaN(num)) {
    throw new Error(`${label} يجب أن تكون رقمًا.`);
  }
  if (num < 0 || num > 100) {
    throw new Error(`${label} يجب أن تكون بين 0 و 100.`);
  }
  return num;
}

class Student {
  #id;
  #name;
  #grades;
  #attendance;

  constructor(id, name, grades, attendance) {
    this.#id = id;
    this.name = name;             
    this.grades = grades;        
    this.attendance = attendance;
  }

  get id() { return this.#id; }

  get name() { return this.#name; }
  set name(value) {
    if (typeof value !== "string" || value.trim() === "") {
      throw new Error("اسم الطالب فارغ. من فضلك اكتب الاسم.");
    }
    this.#name = value.trim();
  }

  get grades() { return [...this.#grades]; }
  set grades(values) {
    if (!Array.isArray(values) || values.length !== 3) {
      throw new Error("يجب إدخال درجات 3 مواد.");
    }
    this.#grades = values.map((v, i) => parseScore(v, `درجة المادة ${i + 1}`));
  }

  get attendance() { return this.#attendance; }
  set attendance(value) {
    this.#attendance = parseScore(value, "نسبة الحضور");
  }

  calcAverage() {
    const total = this.#grades.reduce((sum, g) => sum + g, 0);
    return total / this.#grades.length;
  }

  getGrade(avg) {
    if (avg >= 90) return "A";
    else if (avg >= 80) return "B";
    else if (avg >= 70) return "C";
    else if (avg >= 60) return "D";
    else if (avg >= 50) return "E";
    else return "F";
  }

  getResult() {
    if (this.calcAverage() >= 50 && this.#attendance >= 75) return "ناجح";
    return "يحتاج مراجعة";
  }
}


const studentsList = [];
let nextId = 101;

const nameInput = document.getElementById("studentName");
const grade1 = document.getElementById("grade1");
const grade2 = document.getElementById("grade2");
const grade3 = document.getElementById("grade3");
const attendanceInput = document.getElementById("attendance");
const addBtn = document.getElementById("addBtn");
const curveBtn = document.getElementById("curveBtn");
const errorBox = document.getElementById("errorBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");
const statTotal = document.getElementById("statTotal");
const statRate = document.getElementById("statRate");
const statRing = document.getElementById("statRing");
const statReview = document.getElementById("statReview");
const statAvg = document.getElementById("statAvg");
const toast = document.getElementById("toast");

const ICON_ARROW = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>`;
const ICON_TRASH = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 002 2h6a2 2 0 002-2l1-12M9 7V4h6v3"/></svg>`;
const REPORT_PLACEHOLDER = `<p class="empty-line">اضغط «تفعيل لجنة الرأفة» لعرض التقرير النهائي.</p>`;

function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function showError(message) {
  errorBox.classList.add("d-none");
  void errorBox.offsetWidth; 
  errorBox.textContent = message;
  errorBox.classList.remove("d-none");
}
function clearError() {
  errorBox.textContent = "";
  errorBox.classList.add("d-none");
}

let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function gradeClass(g) {
  return g <= "C" ? "g-good" : g <= "E" ? "g-mid" : "g-low";
}

function renderStudents() {
  
  const total = studentsList.length;
  const passed = studentsList.filter((s) => s.getResult() === "ناجح").length;
  const classAvg = total ? studentsList.reduce((sum, s) => sum + s.calcAverage(), 0) / total : 0;
  const rate = total ? Math.round((passed / total) * 100) : 0;
  statTotal.textContent = total;
  statRate.textContent = rate + "%";
  statRing.style.setProperty("--p", rate);
  statReview.textContent = total - passed;
  statAvg.textContent = classAvg.toFixed(1);

  if (total === 0) {
    studentsBox.innerHTML = `<div class="empty"><div class="empty-ico">＋</div><p>لم تتم إضافة أي طالب بعد.<br>ابدأ بإدخال بيانات أول طالب من النموذج.</p></div>`;
    return;
  }

  studentsBox.innerHTML = studentsList
    .map((s) => {
      const avg = s.calcAverage();
      const grade = s.getGrade(avg);
      const ok = s.getResult() === "ناجح";
      const letter = escapeHTML(Array.from(s.name)[0]);
      return `
      <article class="row-card">
        <div class="avatar av${(s.id % 3) + 1}">${letter}</div>
        <div class="who"><strong>${escapeHTML(s.name)}</strong><small>رقم الجلوس ${s.id} · حضور ${s.attendance}%</small></div>
        <div class="avg"><b>${avg.toFixed(1)}</b><div class="bar"><i style="width:${Math.min(avg, 100)}%"></i></div></div>
        <span class="grade ${gradeClass(grade)}">${grade}</span>
        <span class="pill ${ok ? "ok" : "bad"}">${s.getResult()}</span>
        <button type="button" class="del" data-id="${s.id}" aria-label="حذف ${escapeHTML(s.name)}">${ICON_TRASH}</button>
      </article>`;
    })
    .join("");
}

addBtn.onclick = function () {
  try {
    const student = new Student(
      nextId,
      nameInput.value,
      [grade1.value, grade2.value, grade3.value],
      attendanceInput.value
    );
    studentsList.push(student);
    nextId++;

    renderStudents();
    reportBox.innerHTML = REPORT_PLACEHOLDER;
    clearError();
    showToast(`تمت إضافة ${student.name}`);

    nameInput.value = "";
    grade1.value = "";
    grade2.value = "";
    grade3.value = "";
    attendanceInput.value = "";
    nameInput.focus();
  } catch (error) {
    showError(error.message); 
  }
};

[nameInput, grade1, grade2, grade3, attendanceInput].forEach((input) => {
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addBtn.onclick();
  });
});

studentsBox.onclick = function (e) {
  const btn = e.target.closest(".del");
  if (!btn) return;
  const index = studentsList.findIndex((s) => s.id === Number(btn.dataset.id));
  if (index !== -1) {
    studentsList.splice(index, 1);
    renderStudents();
    reportBox.innerHTML = REPORT_PLACEHOLDER;
  }
};

curveBtn.onclick = function () {
  if (studentsList.length === 0) {
    reportBox.innerHTML = `<p class="notice">أضف طلابًا أولًا قبل تفعيل لجنة الرأفة.</p>`;
    return;
  }


  const strugglers = studentsList.filter((s) => {
    const avg = s.calcAverage();
    return avg >= 40 && avg <= 49;
  });

  const curved = strugglers.map((s) => ({
    name: s.name,
    attendance: s.attendance,
    oldAverage: s.calcAverage(),
    newAverage: s.calcAverage() + 5,
  }));


  const total = curved.reduce((sum, s) => sum + s.newAverage, 0);
  const curvedAverage = curved.length > 0 ? total / curved.length : 0;

  if (curved.length === 0) {
    reportBox.innerHTML = `<p class="notice">لا يوجد طلاب متعثرون (متوسط من 40 إلى 49). لا حاجة للرأفة.</p>`;
    return;
  }

  reportBox.innerHTML = `
    <div class="row g-3">
      <div class="col-6"><div class="report-stat"><strong>${curved.length}</strong><span>عدد المتعثرين</span></div></div>
      <div class="col-6"><div class="report-stat"><strong>${curvedAverage.toFixed(2)}</strong><span>المتوسط بعد الرأفة</span></div></div>
    </div>
    ${curved
      .map((s) => {
        const ok = s.newAverage >= 50 && s.attendance >= 75;
        const note = ok
          ? "بعد الرأفة: ناجح"
          : s.newAverage < 50
            ? "ما زال أقل من 50 بعد الرأفة"
            : "المتوسط كافٍ لكن الحضور أقل من 75%";
        return `
        <div class="case">
          <strong>${escapeHTML(s.name)}</strong>
          <span class="flow"><span class="old">${s.oldAverage.toFixed(1)}</span>${ICON_ARROW}<strong>${s.newAverage.toFixed(1)}</strong></span>
          <small>${note}</small>
        </div>`;
      })
      .join("")}`;
};
