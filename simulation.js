/* =====================================================
   VR COMPUTER LAB 4.0
   O'QUV SIMULYATORI
   4 ta topshiriq, 2 ta nosozlik, test va reyting
===================================================== */

(() => {
  "use strict";

  // 1. TOPSHIRIQLAR — jami 4 ta
  const tasks = [
    {
      id: "safety-check",
      title: "Himoya vositalarini tekshirish",
      description: "Avval xavfsizlik vositalarini tekshiring.",
      success: "Himoya vositalari tekshirildi!",
      points: 20
    },
    {
      id: "monitor",
      title: "Kompyuterni ishga tushirish",
      description: "Monitor va kompyuter tizimini ishga tushiring.",
      success: "Kompyuter muvaffaqiyatli ishga tushdi!",
      points: 20
    },
    {
      id: "keyboard",
      title: "Qurilmalarni tekshirish",
      description: "Klaviatura va boshqa qurilmalarni tekshiring.",
      success: "Kiritish qurilmalari tekshirildi!",
      points: 20
    },
    {
      id: "shutdown-button",
      title: "Kompyuterni xavfsiz o‘chirish",
      description: "Ish yakunida kompyuterni to‘g‘ri o‘chiring.",
      success: "Kompyuter xavfsiz o‘chirildi!",
      points: 20
    }
  ];

  // 2. FAQAT IKKITA NOSOZLIK
  const faults = [
    {
      id: "fan-fault",
      name: "Sovitish ventilyatori nosozligi",
      explanation: "Ventilyator ishlamayapti. Kompyuter qizib ketishi mumkin.",
      solution: "Ventilyatorni tekshiring, changdan tozalang va zarur bo‘lsa almashtiring."
    },
    {
      id: "usb-fault",
      name: "USB port nosozligi",
      explanation: "USB qurilmasi port orqali aniqlanmayapti.",
      solution: "USB port va qurilma ulanishini tekshiring."
    }
  ];

  // 3. ERKIN O‘RGANISH MA’LUMOTLARI
  const exploreInfo = {
    "system-case": {
      title: "Kompyuter korpusi",
      text: "Korpus kompyuterning asosiy qismlarini himoya qiladi. Uning ichida protsessor, operativ xotira va ona plata joylashadi."
    },
    "safety-check": {
      title: "Himoya vositalari",
      text: "Kompyuter bilan ishlashdan oldin elektr xavfsizligi va himoya vositalarini tekshirish zarur."
    },
    "power-button": {
      title: "Quvvat tugmasi",
      text: "Quvvat tugmasi kompyuterni ishga tushirish uchun ishlatiladi."
    },
    "monitor": {
      title: "Monitor",
      text: "Monitor axborotni ekranda ko‘rsatadigan chiqarish qurilmasidir."
    },
    "keyboard": {
      title: "Klaviatura",
      text: "Klaviatura matn va buyruqlarni kompyuterga kiritish uchun ishlatiladi."
    },
    "mouse": {
      title: "Sichqoncha",
      text: "Sichqoncha kursorni boshqarish va obyektlarni tanlash uchun xizmat qiladi."
    },
    "fan-fault": {
      title: "Sovitish ventilyatori",
      text: "Ventilyator kompyuter ichidagi issiqlikni tashqariga chiqarishga yordam beradi."
    },
    "usb-fault": {
      title: "USB port",
      text: "USB port klaviatura, sichqoncha, fleshka va boshqa qurilmalarni ulash uchun ishlatiladi."
    }
  };

  // 4. TEST SAVOLLARI
  const quizQuestions = [
    {
      question: "Kompyuterning asosiy hisoblash qurilmasi qaysi?",
      answers: ["Monitor", "Protsessor", "Klaviatura", "Sichqoncha"],
      correct: 1
    },
    {
      question: "Monitor qanday qurilma hisoblanadi?",
      answers: ["Kiritish", "Saqlash", "Chiqarish", "Tarmoq"],
      correct: 2
    },
    {
      question: "Kompyuter qizib ketishining oldini nima oladi?",
      answers: ["Klaviatura", "Ventilyator", "Sichqoncha", "USB kabel"],
      correct: 1
    },
    {
      question: "Kompyuterni qanday o‘chirish kerak?",
      answers: [
        "Elektr simini tortish",
        "Monitorni urish",
        "Tizim orqali xavfsiz o‘chirish",
        "Klaviaturani uzish"
      ],
      correct: 2
    },
    {
      question: "USB port nima uchun ishlatiladi?",
      answers: [
        "Qurilmalarni ulash",
        "Ekranni yoritish",
        "Kompyuterni sovitish",
        "Ovoz chiqarish"
      ],
      correct: 0
    }
  ];

  // 5. ASOSIY O‘ZGARUVCHILAR
  let currentStep = 0;
  let score = 0;
  let errors = 0;
  let elapsed = 0;

  let completed = false;
  let currentMode = "training";
  let voiceEnabled = true;

  let timerInterval = null;
  let timerStarted = false;
  let faultIndex = 0;

  let medals = [];
  let explored = [];

  let quizIndex = 0;
  let quizScore = 0;
  let quizFinished = false;

  const $ = id => document.getElementById(id);

  // 6. XABAR CHIQARISH
  function showMessage(message, duration = 3500) {
    const toast = $("toast");

    if (toast) {
      toast.textContent = message;
      toast.classList.add("show");

      clearTimeout(showMessage.timeout);

      showMessage.timeout = setTimeout(() => {
        toast.classList.remove("show");
      }, duration);
    }

    const hint = $("hint");
    if (hint) hint.textContent = message;
  }

  // 7. OVOZLI YORDAMCHI
  function speak(message) {
    if (!voiceEnabled) return;

    if (!("speechSynthesis" in window)) {
      showMessage("Brauzeringiz ovozli yordamchini qo‘llab-quvvatlamaydi.");
      return;
    }

    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = "uz-UZ";
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    speechSynthesis.speak(utterance);
  }

  window.speak = speak;

  window.ovozniAlmashtirish = function () {
    voiceEnabled = !voiceEnabled;

    const button = $("voiceButton");

    if (button) {
      button.textContent = voiceEnabled ? "🔊 Ovoz ON" : "🔇 Ovoz OFF";
    }

    if (!voiceEnabled && "speechSynthesis" in window) {
      speechSynthesis.cancel();
    }

    showMessage(voiceEnabled
      ? "Ovozli yordamchi yoqildi."
      : "Ovozli yordamchi o‘chirildi."
    );
  };

  // 8. VAQT HISOBLAGICH
  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return String(mins).padStart(2, "0") + ":" +
           String(secs).padStart(2, "0");
  }

  function updateTimer() {
    const timer = $("timer");
    if (timer) timer.textContent = formatTime(elapsed);
  }

  function startTimer() {
    if (timerStarted || completed) return;

    timerStarted = true;

    timerInterval = setInterval(() => {
      elapsed++;
      updateTimer();
      saveProgress();
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = null;
    timerStarted = false;
  }

  // 9. PROGRESS SAQLASH
  function saveProgress() {
    if (!window.VRProgress) return;

    VRProgress.save({
      version: 4,
      step: Math.min(currentStep, 4),
      score,
      errors,
      elapsed,
      completed,
      mode: currentMode,
      medals,
      faultIndex,
      explored,
      quiz: {
        completed: quizFinished,
        score: quizScore,
        total: quizQuestions.length
      }
    });
  }

  function restoreProgress() {
    if (!window.VRProgress) return;

    const data = VRProgress.load();

    currentStep = Math.min(4, Math.max(0, Number(data.step) || 0));
    score = Number(data.score) || 0;
    errors = Number(data.errors) || 0;
    elapsed = Number(data.elapsed) || 0;

    completed = Boolean(data.completed);
    currentMode = data.mode || "training";

    medals = Array.isArray(data.medals) ? data.medals : [];
    explored = Array.isArray(data.explored) ? data.explored : [];

    faultIndex = Number(data.faultIndex) || 0;

    if (data.quiz) {
      quizFinished = Boolean(data.quiz.completed);
      quizScore = Number(data.quiz.score) || 0;
    }

    if (currentStep >= 4) completed = true;
  }

  // 10. INTERFEYSNI YANGILASH
  function updateInterface() {
    if ($("score")) $("score").textContent = score;
    if ($("errors")) $("errors").textContent = errors;
    if ($("medals")) $("medals").textContent = medals.length + "/5";

    const percent = (currentStep / 4) * 100;

    if ($("progressBar")) {
      $("progressBar").style.width = percent + "%";
    }

    if ($("progressText")) {
      $("progressText").textContent = currentStep + "/4";
    }

    document.querySelectorAll("#steps .step").forEach((element, index) => {
      element.classList.toggle("done", index < currentStep);
      element.classList.toggle(
        "active",
        index === currentStep && !completed
      );
    });

    const modeText = $("modeText");

    if (modeText) {
      const names = {
        training: "O‘quv rejimi",
        explore: "Erkin o‘rganish",
        fault: "Nosozliklarni aniqlash"
      };

      modeText.textContent = names[currentMode];
    }

    updateTimer();
  }

  // 11. MEDALLAR
  function addMedal(name) {
    if (medals.includes(name)) return;

    medals.push(name);

    if (window.VRProgress) VRProgress.addMedal(name);

    updateInterface();
    showMessage("🏅 Yangi medal: " + name);
  }

  function checkMedals() {
    if (currentStep >= 1) addMedal("Birinchi qadam");
    if (currentStep >= 3) addMedal("Faol o‘quvchi");
    if (currentStep >= 4) addMedal("Kompyuter mutaxassisi");

    if (completed && errors === 0) {
      addMedal("Mukammal natija");
    }
  }

  // 12. 3D OBYEKTLARNI BOSHQARISH
  function setVisible(id, visible) {
    const object = $(id);
    if (object) object.setAttribute("visible", visible);
  }

  function setColor(id, color) {
    const object = $(id);
    if (object) object.setAttribute("color", color);
  }

  // 13. KOMPYUTER EKRANI
  function turnComputerOn() {
    const screen = $("monitor-screen");
    const text = $("screen-text");

    if (screen) screen.setAttribute("color", "#063e62");

    if (text) {
      text.setAttribute("value", "SYSTEM STARTED");
      text.setAttribute("color", "#52ffae");
    }

    setColor("power-button", "#52ffae");
    showMessage("Kompyuter ishga tushirildi!");
  }

  function turnComputerOff() {
    const screen = $("monitor-screen");
    const text = $("screen-text");

    if (screen) screen.setAttribute("color", "#071827");

    if (text) {
      text.setAttribute("value", "SYSTEM OFF");
      text.setAttribute("color", "#ff8888");
    }

    setColor("power-button", "#555555");
    showMessage("Kompyuter xavfsiz o‘chirildi!");
  }

  // 14. TOPSHIRIQNI TEKSHIRISH
  function checkTask(id) {
    if (currentMode !== "training") return;

    if (completed) {
      showMessage("Barcha topshiriqlar bajarilgan!");
      return;
    }

    const task = tasks[currentStep];
    if (!task) return;

    startTimer();

    if (id !== task.id) {
      errors++;
      updateInterface();
      saveProgress();

      showMessage("❌ Bu hozirgi topshiriq emas. " + task.description);
      speak("Bu to‘g‘ri obyekt emas. " + task.description);
      return;
    }

    score += task.points;
    currentStep++;

    if (id === "monitor") turnComputerOn();
    if (id === "shutdown-button") turnComputerOff();

    showMessage("✅ " + task.success);
    speak(task.success);

    checkMedals();

    if (currentStep >= 4) finishTraining();

    updateInterface();
    saveProgress();
  }

  // 15. MASHG‘ULOTNI YAKUNLASH
  function finishTraining() {
    if (completed) return;

    completed = true;
    stopTimer();

    addMedal("Kompyuter mutaxassisi");

    if (errors === 0) addMedal("Mukammal natija");

    const resultBox = $("resultBox");
    const resultText = $("resultText");

    if (resultBox) resultBox.style.display = "block";

    if (resultText) {
      resultText.innerHTML =
        "<p>🎉 Barcha 4 ta topshiriq bajarildi!</p>" +
        "<p>Umumiy ball: <strong>" + score + "</strong></p>" +
        "<p>Xatolar: <strong>" + errors + "</strong></p>" +
        "<p>Vaqt: <strong>" + formatTime(elapsed) + "</strong></p>";
    }

    if (window.VRProgress) {
      VRProgress.addHistory({
        score,
        errors,
        elapsed,
        completed: true
      });
    }

    if (window.VRProgress && VRProgress.addLeaderboard) {
      VRProgress.addLeaderboard({
        name: "Talaba",
        score,
        errors,
        elapsed
      });
    }

    saveProgress();

    showMessage("🏆 Tabriklaymiz! Mashg‘ulot yakunlandi!", 6000);
    speak("Tabriklaymiz! Siz barcha topshiriqlarni bajardingiz.");
  }

  // 16. ERKIN O‘RGANISH
  function exploreObject(id) {
    if (currentMode !== "explore") return;

    const info = exploreInfo[id];
    if (!info) return;

    if (!explored.includes(id)) {
      explored.push(id);

      if (window.VRProgress) VRProgress.addExplored(id);
    }

    const message = info.title + ": " + info.text;

    showMessage(message, 6000);
    speak(message);

    if (explored.length >= 4) addMedal("Tadqiqotchi");

    saveProgress();
  }

  // 17. NOSOZLIKLARNI ANIQLASH
  function prepareFaultMode() {
    faults.forEach((fault, index) => {
      setVisible(fault.id, index === faultIndex);
    });
  }

  function diagnoseFault(id) {
    if (currentMode !== "fault") return;

    const fault = faults.find(item => item.id === id);
    if (!fault) return;

    if (faults[faultIndex].id !== id) {
      errors++;
      updateInterface();
      saveProgress();

      showMessage("Bu hozirgi nosozlik emas. Boshqa obyektni tekshiring.");
      return;
    }

    score += 15;

    showMessage(
      "✅ " + fault.name + ". " + fault.solution,
      6500
    );

    speak(fault.name + ". " + fault.solution);

    setVisible(id, false);
    faultIndex++;

    if (faultIndex >= faults.length) {
      addMedal("Diagnostika ustasi");
      showMessage("🏆 Ikkala nosozlik ham aniqlandi!", 5000);
      speak("Diagnostika mashg‘uloti yakunlandi.");
      faultIndex = 0;
    }

    prepareFaultMode();
    updateInterface();
    saveProgress();
  }

  // 18. REJIMNI ALMASHTIRISH
  function setMode(mode) {
    if (!["training", "explore", "fault"].includes(mode)) return;

    currentMode = mode;

    document.querySelectorAll("[data-mode]").forEach(button => {
      button.classList.toggle("active", button.dataset.mode === mode);
    });

    tasks.forEach(task => setVisible(task.id, true));

    if (mode === "training") {
      faults.forEach(fault => setVisible(fault.id, false));
      showMessage("🎓 O‘quv rejimi. Topshiriqlarni tartib bilan bajaring.");
    }

    if (mode === "explore") {
      faults.forEach(fault => setVisible(fault.id, true));
      showMessage("🔍 Erkin o‘rganish rejimi. 3D obyektlarni bosing.");
    }

    if (mode === "fault") {
      prepareFaultMode();
      showMessage("🛠️ Qizil rangdagi nosoz obyektni toping.");
    }

    updateInterface();
    saveProgress();
  }

  window.setMode = setMode;

  // 19. YO‘RIQNOMA
  window.yordam = function () {
    const messages = {
      training: "O‘quv rejimida to‘rtta topshiriqni tartib bilan bajaring.",
      explore: "Erkin o‘rganish rejimida 3D obyektlarni bosing.",
      fault: "Nosozlik rejimida ikkita nosoz obyektni toping."
    };

    showMessage(messages[currentMode], 7000);
    speak(messages[currentMode]);
  };

  // 20. NATIJALAR TARIXI
  window.showHistory = function () {
    const box = $("historyBox");
    const content = $("historyText");

    if (!box || !content) {
      showMessage("Natijalar tarixi paneli topilmadi.");
      return;
    }

    const visible = box.style.display !== "block";
    box.style.display = visible ? "block" : "none";

    if (!visible) return;

    const history = window.VRProgress
      ? VRProgress.getHistory()
      : [];

    if (!history.length) {
      content.innerHTML = "<p>Hozircha saqlangan natijalar yo‘q.</p>";
      return;
    }

    content.innerHTML = "";

    history.slice().reverse().forEach((item, index) => {
      const row = document.createElement("p");
      row.textContent =
        (index + 1) + ". " +
        new Date(item.date).toLocaleString("uz-UZ") +
        " | Ball: " + item.score +
        " | Xatolar: " + item.errors +
        " | Vaqt: " + formatTime(item.elapsed);

      content.appendChild(row);
    });
  };

  
// 21. TEST TIZIMI
function createQuizPanel() {
    // HTML ichidagi mavjud test panelini tekshiramiz
    let panel = $("quizPanel");

    // Agar panel mavjud bo'lmasa, uni yaratamiz
    if (!panel) {
        panel = document.createElement("section");
        panel.id = "quizPanel";
        panel.style.cssText = `
            display: none;
            margin: 20px 0;
            padding: 22px;
            background: #102b46;
            color: white;
            border: 1px solid #2876a8;
            border-radius: 14px;
        `;

        panel.innerHTML = `
            <h2>🧠 Bilimni tekshirish testi</h2>
            <p id="quizProgress">Savol 1/5</p>
            <h3 id="quizQuestion"></h3>
            <div id="quizAnswers"></div>
            <p id="quizFeedback"></p>
            <button id="quizNext" type="button">Keyingi savol</button>
            <p id="quizResult"></p>
        `;

        const target = $("resultBox") || document.body;
        target.parentNode.insertBefore(panel, target.nextSibling);
    }

    // Tugmaga hodisani faqat bir marta biriktiramiz
    const nextButton = $("quizNext");

    if (nextButton && !nextButton.dataset.bound) {
        nextButton.addEventListener("click", nextQuizQuestion);
        nextButton.dataset.bound = "true";
    }
}


  function startQuiz() {
    createQuizPanel();

    quizIndex = 0;
    quizScore = 0;
    quizFinished = false;

    $("quizPanel").style.display = "block";
    $("quizResult").textContent = "";

    renderQuizQuestion();

    $("quizPanel").scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  }

  function renderQuizQuestion() {
    const question = quizQuestions[quizIndex];

    if (!question) return;

    $("quizProgress").textContent =
      "Savol " + (quizIndex + 1) + "/" + quizQuestions.length;

    $("quizQuestion").textContent = question.question;
    $("quizAnswers").innerHTML = "";
    $("quizFeedback").textContent = "";
    $("quizNext").disabled = true;

    question.answers.forEach((answer, index) => {
      const button = document.createElement("button");

      button.type = "button";
      button.textContent = answer;
      button.style.cssText = `
        display:block;
        width:100%;
        text-align:left;
        margin:8px 0;
        padding:12px;
        border:1px solid #428bb8;
        border-radius:8px;
        background:#183e5e;
        color:white;
        cursor:pointer;
      `;

      button.addEventListener("click", () => {
        checkQuizAnswer(index, button);
      });

      $("quizAnswers").appendChild(button);
    });
  }

  function checkQuizAnswer(selected, selectedButton) {
    const question = quizQuestions[quizIndex];
    const buttons = $("quizAnswers").querySelectorAll("button");

    buttons.forEach(button => button.disabled = true);

    if (selected === question.correct) {
      quizScore++;
      selectedButton.style.background = "#16734b";
      $("quizFeedback").textContent = "✅ To‘g‘ri javob!";
    } else {
      selectedButton.style.background = "#9b3030";
      buttons[question.correct].style.background = "#16734b";
      $("quizFeedback").textContent =
        "❌ Noto‘g‘ri. To‘g‘ri javob: " +
        question.answers[question.correct];
    }

    $("quizNext").disabled = false;
  }

  function nextQuizQuestion() {
    quizIndex++;

    if (quizIndex >= quizQuestions.length) {
      finishQuiz();
      return;
    }

    renderQuizQuestion();
  }

  function finishQuiz() {
    quizFinished = true;

    const percent = Math.round(
      (quizScore / quizQuestions.length) * 100
    );

    const bonus = quizScore * 5;
    score += bonus;

    $("quizQuestion").textContent = "Test yakunlandi!";
    $("quizAnswers").innerHTML = "";
    $("quizFeedback").textContent = "";

    $("quizNext").style.display = "none";

    $("quizResult").innerHTML =
      "<h3>Natija: " + quizScore + "/" +
      quizQuestions.length + "</h3>" +
      "<p>Foiz: " + percent + "%</p>" +
      "<p>Qo‘shimcha ball: +" + bonus + "</p>";

    if (percent >= 80) addMedal("Bilimdon");
    if (percent === 100) addMedal("Test chempioni");

    if (window.VRProgress && VRProgress.saveQuizResult) {
      VRProgress.saveQuizResult({
        completed: true,
        score: quizScore,
        total: quizQuestions.length
      });
    }

    saveProgress();
    updateInterface();
    speak("Test yakunlandi. Siz " + quizScore + " ta savolga to‘g‘ri javob berdingiz.");
  }

  window.startQuiz = startQuiz;

  
// 22. REYTING JADVALI
function showLeaderboard() {
    if (!window.VRProgress || !VRProgress.getLeaderboard) {
        showMessage("Reyting tizimi mavjud emas.");
        return;
    }

    let box = $("leaderboardBox");

    if (!box) {
        box = document.createElement("section");
        box.id = "leaderboardBox";
        box.style.cssText = `
            margin:20px 0;
            padding:20px;
            border-radius:14px;
            background:#102b46;
            color:white;
        `;
        document.body.appendChild(box);
    }

    // Reyting oynasini ko'rsatish
    box.style.display = "block";

    const entries = VRProgress.getLeaderboard();
    let html = "<h2>🏆 Reyting daftarchasi</h2>";

    if (!entries || entries.length === 0) {
        html += "<p>Hozircha reytingda natijalar yo‘q. Avval test yoki mashg‘ulotni yakunlang.</p>";
    } else {
        html += `
            <table style="width:100%;border-collapse:collapse;text-align:center">
                <tr>
                    <th>O‘rin</th>
                    <th>Ism</th>
                    <th>Ball</th>
                    <th>Vaqt</th>
                </tr>
        `;

        entries.slice(0, 10).forEach((entry, index) => {
            html += `
                <tr>
                    <td>${index + 1}</td>
                    <td>${escapeHTML(entry.name || "Talaba")}</td>
                    <td>${Number(entry.score) || 0}</td>
                    <td>${formatTime(Number(entry.elapsed) || 0)}</td>
                </tr>
            `;
        });

        html += "</table>";
    }

    box.innerHTML = html;
    box.scrollIntoView({ behavior: "smooth", block: "center" });
}

window.showLeaderboard = showLeaderboard;


  // 23. SERTIFIKAT
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[character]);
  }

  function sertifikat() {
    if (!completed) {
      showMessage("Sertifikat olish uchun avval 4 ta topshiriqni bajaring.");
      return;
    }

    const input = $("studentName");
    const studentName = input ? input.value.trim() : "";

    if (!studentName) {
      showMessage("Iltimos, talaba ismini kiriting.");
      if (input) input.focus();
      return;
    }

    const certificateWindow = window.open(
      "",
      "_blank",
      "width=950,height=700"
    );

    if (!certificateWindow) {
      showMessage("Brauzerda yangi oyna ochishga ruxsat bering.");
      return;
    }

    const safeName = escapeHTML(studentName);
    const date = new Date().toLocaleDateString("uz-UZ");

    certificateWindow.document.write(`
      <!DOCTYPE html>
      <html lang="uz">
      <head>
        <meta charset="UTF-8">
        <title>VR Computer Lab — Sertifikat</title>
        <style>
          *{box-sizing:border-box}
          body{margin:0;padding:30px;background:#e9eff5;font-family:Georgia,serif}
          .certificate{max-width:850px;min-height:570px;margin:auto;padding:45px;text-align:center;background:white;border:12px double #17466c;outline:3px solid #c49b42;outline-offset:-22px}
          .logo{font-size:42px}
          h1{color:#17466c;font-size:36px;letter-spacing:3px}
          .subtitle{color:#b08b39;font-size:18px;letter-spacing:2px}
          .name{margin:35px 0;padding-bottom:12px;border-bottom:2px solid #c49b42;color:#123d62;font-size:36px;font-weight:bold}
          .description{font-size:17px;line-height:1.7;color:#34495e}
          .results{display:flex;justify-content:center;gap:45px;margin:35px 0;color:#17466c}
          .results strong{display:block;font-size:25px}
          button{margin-top:25px;padding:12px 30px;border:0;border-radius:7px;background:#17466c;color:white;font-size:15px;cursor:pointer}
          @media print{body{padding:0;background:white}.certificate{min-height:100vh}button{display:none}}
        </style>
      </head>
      <body>
        <div class="certificate">
          <div class="logo">🏆</div>
          <h1>SERTIFIKAT</h1>
          <div class="subtitle">VR COMPUTER LAB 4.0</div>
          <p class="description">Ushbu sertifikat</p>
          <div class="name">${safeName}</div>
          <p class="description">
            Virtual kompyuter laboratoriyasidagi amaliy mashg‘ulotlarni
            muvaffaqiyatli yakunlagani uchun taqdim etiladi.
          </p>
          <div class="results">
            <div><strong>${score}</strong>Umumiy ball</div>
            <div><strong>${errors}</strong>Xatolar</div>
            <div><strong>${formatTime(elapsed)}</strong>Sarflangan vaqt</div>
          </div>
          <p>Berilgan sana: ${date}</p>
          <button onclick="window.print()">Sertifikatni chop etish</button>
        </div>
      </body>
      </html>
    `);

    certificateWindow.document.close();
    showMessage("Sertifikat oynasi yaratildi!");
  }

  window.sertifikat = sertifikat;

  // 24. QAYTA BOSHLASH
  window.qaytaBoshlash = function () {
    if (!confirm("Mashg‘ulotni qayta boshlaysizmi?")) return;

    stopTimer();

    currentStep = 0;
    score = 0;
    errors = 0;
    elapsed = 0;
    completed = false;
    currentMode = "training";
    faultIndex = 0;
    medals = [];
    explored = [];

    quizIndex = 0;
    quizScore = 0;
    quizFinished = false;

    if (window.VRProgress) {
      VRProgress.clear();
      VRProgress.reset();
    }

    if ($("resultBox")) $("resultBox").style.display = "none";
    if ($("historyBox")) $("historyBox").style.display = "none";
    if ($("quizPanel")) $("quizPanel").style.display = "none";

    tasks.forEach(task => setVisible(task.id, true));
    faults.forEach(fault => setVisible(fault.id, false));

    setColor("power-button", "#16d989");

    if ($("monitor-screen")) {
      $("monitor-screen").setAttribute("color", "#071827");
    }

    if ($("screen-text")) {
      $("screen-text").setAttribute("value", "VR COMPUTER LAB");
      $("screen-text").setAttribute("color", "#42d9ff");
    }

    if ($("quizNext")) $("quizNext").style.display = "inline-block";

    setMode("training");
    updateInterface();
    saveProgress();

    showMessage("Mashg‘ulot boshidan boshlandi!");
  };

  // 25. 3D OBYEKTLARGA HODISALAR
  function addObjectEvents() {
    tasks.forEach(task => {
      const object = $(task.id);
      if (!object) return;

      object.addEventListener("click", () => checkTask(task.id));
    });

    Object.keys(exploreInfo).forEach(id => {
      const object = $(id);
      if (!object) return;

      object.addEventListener("click", () => exploreObject(id));
    });

    faults.forEach(fault => {
      const object = $(fault.id);
      if (!object) return;

      object.addEventListener("click", () => diagnoseFault(fault.id));
    });
  }

  // 26. DASTURNI ISHGA TUSHIRISH
  function initialize() {
    restoreProgress();
    updateInterface();
    addObjectEvents();
    createQuizPanel();

    setMode(currentMode);

    if (!completed && currentStep > 0) startTimer();

    if (completed) {
      if ($("resultBox")) $("resultBox").style.display = "block";

      if ($("resultText")) {
        $("resultText").innerHTML =
          "<p>🎉 Mashg‘ulot avval yakunlangan.</p>" +
          "<p>Ball: <strong>" + score + "</strong></p>" +
          "<p>Xatolar: <strong>" + errors + "</strong></p>" +
          "<p>Vaqt: <strong>" + formatTime(elapsed) + "</strong></p>";
      }
    }

    console.log("VR Computer Lab 4.0 ishga tushdi!");
    console.log("Topshiriqlar:", tasks.length);
    console.log("Nosozliklar:", faults.length);
  }

  function waitForScene() {
    const scene = document.querySelector("a-scene");

    if (scene && scene.hasLoaded) {
      initialize();
    } else if (scene) {
      scene.addEventListener("loaded", initialize, { once: true });
    } else {
      initialize();
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", waitForScene, { once: true });
  } else {
    waitForScene();
  }

})();