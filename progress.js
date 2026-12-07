
/* =====================================================
   VR COMPUTER LAB 4.0
   PROGRESS MANAGEMENT SYSTEM
   O'quv jarayoni, test va reytingni saqlash
===================================================== */

const VRProgress = (() => {
  const STORAGE_KEY = "vrComputerLab_progress_v4";
  const OLD_KEYS = [
    "vrComputerLab_progress_v3",
    "vrComputerLab_progress_v2"
  ];

  const defaultState = {
    version: 4,
    step: 0,
    score: 0,
    errors: 0,
    elapsed: 0,
    startedAt: null,
    completed: false,
    mode: "training",
    medals: [],
    faultIndex: 0,
    explored: [],
    history: [],
    quiz: {
      completed: false,
      score: 0,
      total: 0
    },
    leaderboard: [],
    updatedAt: null
  };

  function cloneState(state) {
    return JSON.parse(JSON.stringify(state));
  }

  function safeNumber(value, fallback = 0) {
    const number = Number(value);
    return Number.isFinite(number) && number >= 0
      ? number
      : fallback;
  }

  function normalizeState(data) {
    if (!data || typeof data !== "object") {
      return cloneState(defaultState);
    }

    const state = {
      ...cloneState(defaultState),
      ...data
    };

    state.version = 4;
    state.step = Math.min(4, Math.floor(safeNumber(state.step)));
    state.score = Math.floor(safeNumber(state.score));
    state.errors = Math.floor(safeNumber(state.errors));
    state.elapsed = Math.floor(safeNumber(state.elapsed));
    state.faultIndex = Math.floor(safeNumber(state.faultIndex));
    state.completed = Boolean(state.completed);

    if (!["training", "explore", "fault"].includes(state.mode)) {
      state.mode = "training";
    }

    state.medals = Array.isArray(state.medals)
      ? [...new Set(state.medals)]
      : [];

    state.explored = Array.isArray(state.explored)
      ? [...new Set(state.explored)]
      : [];

    state.history = Array.isArray(state.history)
      ? state.history.slice(-30)
      : [];

    state.leaderboard = Array.isArray(state.leaderboard)
      ? state.leaderboard.slice(-100)
      : [];

    if (!state.quiz || typeof state.quiz !== "object") {
      state.quiz = cloneState(defaultState.quiz);
    }

    state.quiz.completed = Boolean(state.quiz.completed);
    state.quiz.score = Math.floor(safeNumber(state.quiz.score));
    state.quiz.total = Math.floor(safeNumber(state.quiz.total));

    return state;
  }

  function load() {
    try {
      let saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) {
        for (const key of OLD_KEYS) {
          const oldData = localStorage.getItem(key);
          if (oldData) {
            const migrated = normalizeState(JSON.parse(oldData));
            save(migrated);
            return migrated;
          }
        }
        return cloneState(defaultState);
      }

      return normalizeState(JSON.parse(saved));
    } catch (error) {
      console.error("Progress yuklashda xatolik:", error);
      return cloneState(defaultState);
    }
  }

  function save(data) {
    try {
      const state = normalizeState(data);
      state.updatedAt = new Date().toISOString();

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(state)
      );

      return true;
    } catch (error) {
      console.error("Progress saqlashda xatolik:", error);
      return false;
    }
  }

  function update(key, value) {
    const state = load();

    if (!Object.prototype.hasOwnProperty.call(defaultState, key)) {
      return false;
    }

    state[key] = value;
    return save(state);
  }

  function clear() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      return true;
    } catch (error) {
      console.error("Tozalashda xatolik:", error);
      return false;
    }
  }

  function reset() {
    const freshState = cloneState(defaultState);
    freshState.startedAt = Date.now();
    save(freshState);
    return freshState;
  }

  function addMedal(name) {
    if (!name || typeof name !== "string") return false;

    const state = load();

    if (state.medals.includes(name)) return false;

    state.medals.push(name);
    return save(state);
  }

  function addExplored(objectId) {
    if (!objectId || typeof objectId !== "string") return false;

    const state = load();

    if (state.explored.includes(objectId)) return false;

    state.explored.push(objectId);
    return save(state);
  }

  function addHistory(result) {
    if (!result || typeof result !== "object") return false;

    const state = load();

    state.history.push({
      score: safeNumber(result.score),
      errors: safeNumber(result.errors),
      elapsed: safeNumber(result.elapsed),
      date: new Date().toISOString(),
      completed: Boolean(result.completed)
    });

    state.history = state.history.slice(-30);
    return save(state);
  }

  function getHistory() {
    return load().history;
  }

  function getStatistics() {
    const state = load();

    return {
      score: state.score,
      errors: state.errors,
      elapsed: state.elapsed,
      step: state.step,
      medals: state.medals.length,
      explored: state.explored.length,
      completed: state.completed,
      quiz: state.quiz
    };
  }

  // TEST NATIJASINI SAQLASH
  function saveQuizResult(result) {
    if (!result || typeof result !== "object") return false;

    const state = load();

    state.quiz = {
      completed: true,
      score: Math.floor(safeNumber(result.score)),
      total: Math.floor(safeNumber(result.total))
    };

    return save(state);
  }

  function getQuizResult() {
    return load().quiz;
  }

  // REYTINGGA NATIJA QO'SHISH
  function addLeaderboard(name, score, elapsed) {
    if (!name || typeof name !== "string") return false;

    const state = load();

    state.leaderboard.push({
      name: name.trim().slice(0, 50),
      score: Math.floor(safeNumber(score)),
      elapsed: Math.floor(safeNumber(elapsed)),
      date: new Date().toISOString()
    });

    state.leaderboard.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.elapsed - b.elapsed;
    });

    state.leaderboard = state.leaderboard.slice(0, 100);

    return save(state);
  }

  function getLeaderboard() {
    return load().leaderboard.slice().sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.elapsed - b.elapsed;
    });
  }

  return {
    defaultState,
    load,
    save,
    update,
    clear,
    reset,
    addMedal,
    addExplored,
    addHistory,
    getHistory,
    getStatistics,
    saveQuizResult,
    getQuizResult,
    addLeaderboard,
    getLeaderboard
  };
})();

window.VRProgress = VRProgress;
