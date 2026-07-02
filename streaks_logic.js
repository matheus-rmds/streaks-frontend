//Streaks - Front-end
//Comunicação com a API via fetch(). O front apenas exibe os dados recebidos.

const API_URL = "http://localhost:5000";

let currentUser = JSON.parse(localStorage.getItem("streaks_user")) || null;

const loginScreen = document.getElementById("login-screen");
const appScreen = document.getElementById("app-screen");

const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const loginError = document.getElementById("login-error");
const registerError = document.getElementById("register-error");

const goToRegister = document.getElementById("go-to-register");
const goToLogin = document.getElementById("go-to-login");

const userNameSpan = document.getElementById("user-name");
const logoutButton = document.getElementById("logout-button");

const newHabitButton = document.getElementById("new-habit-button");
const newHabitForm = document.getElementById("new-habit-form");
const cancelNewHabit = document.getElementById("cancel-new-habit");

const habitsListDiv = document.getElementById("habits-list");
const emptyMessage = document.getElementById("empty-message");
const habitCardTemplate = document.getElementById("habit-card-template");

//Navegação entre telas
function showAppScreen() {
  loginScreen.classList.add("hidden");
  appScreen.classList.remove("hidden");
  userNameSpan.textContent = `Olá, ${currentUser.name}`;
  loadHabits();
}

function showLoginScreen() {
  appScreen.classList.add("hidden");
  loginScreen.classList.remove("hidden");
  registerForm.classList.add("hidden");
  loginForm.classList.remove("hidden");
}

goToRegister.addEventListener("click", (e) => {
  e.preventDefault();
  loginForm.classList.add("hidden");
  registerForm.classList.remove("hidden");
});

goToLogin.addEventListener("click", (e) => {
  e.preventDefault();
  registerForm.classList.add("hidden");
  loginForm.classList.remove("hidden");
});

//Autenticação (cadastro / login / logout)
registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  registerError.textContent = "";

  const name = document.getElementById("register-name").value.trim();
  const email = document.getElementById("register-email").value.trim();

  try {
    const response = await fetch(`${API_URL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email }),
    });
    const data = await response.json();

    if (!response.ok) {
      registerError.textContent = data.error || "Erro ao cadastrar.";
      return;
    }

    saveLoggedInUser(data);
    showAppScreen();
  } catch (error) {
    registerError.textContent = "Não foi possível conectar à API. O servidor está rodando?";
  }
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  loginError.textContent = "";

  const email = document.getElementById("login-email").value.trim();

  try {
    const response = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await response.json();

    if (!response.ok) {
      loginError.textContent = data.error || "Erro ao entrar.";
      return;
    }

    saveLoggedInUser(data);
    showAppScreen();
  } catch (error) {
    loginError.textContent = "Não foi possível conectar à API. O servidor está rodando?";
  }
});

function saveLoggedInUser(data) {
  currentUser = data;
  localStorage.setItem("streaks_user", JSON.stringify(data));
}

logoutButton.addEventListener("click", () => {
  currentUser = null;
  localStorage.removeItem("streaks_user");
  showLoginScreen();
});

//Novo hábito (mostrar/esconder formulário)
newHabitButton.addEventListener("click", () => {
  newHabitForm.classList.remove("hidden");
});

cancelNewHabit.addEventListener("click", () => {
  newHabitForm.classList.add("hidden");
  newHabitForm.reset();
});

newHabitForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("new-habit-name").value.trim();
  const frequency = parseInt(document.getElementById("new-habit-frequency").value) || 7;

  try {
    const response = await fetch(`${API_URL}/habits`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: currentUser.id,
        name,
        frequency_goal: frequency,
      }),
    });

    if (!response.ok) {
      alert("Erro ao criar hábito.");
      return;
    }

    newHabitForm.reset();
    newHabitForm.classList.add("hidden");
    loadHabits();
  } catch (error) {
    alert("Não foi possível conectar à API.");
  }
});

//Carregar e renderizar hábitos
//Estado do calendário para cada hábito (mês/ano atual)
const calendarState = {};

async function loadHabits() {
  try {
    const response = await fetch(`${API_URL}/habits/user/${currentUser.id}`);
    const habits = await response.json();

    habitsListDiv.innerHTML = "";

    if (habits.length === 0) {
      emptyMessage.classList.remove("hidden");
      return;
    }
    emptyMessage.classList.add("hidden");

    habits.forEach((habit) => {
      const card = createHabitCard(habit);
      habitsListDiv.appendChild(card);
      loadCalendar(habit.id, card);
    });
  } catch (error) {
    habitsListDiv.innerHTML = "<p>Não foi possível carregar os hábitos. Verifique se a API está rodando.</p>";
  }
}

function createHabitCard(habit) {
  const clone = habitCardTemplate.content.cloneNode(true);
  const card = clone.querySelector(".habit-card");

  card.dataset.habitId = habit.id;
  card.querySelector(".card-name").textContent = habit.name;
  card.querySelector(".streak-number").textContent = habit.current_streak;

  card.querySelector(".mark-today-button").addEventListener("click", () => markToday(habit.id, card));
  card.querySelector(".delete-button").addEventListener("click", () => deleteHabit(habit.id));
  card.querySelector(".edit-button").addEventListener("click", () => enableInlineEdit(card));

  card.querySelector(".prev-month-button").addEventListener("click", () => navigateMonth(habit.id, card, -1));
  card.querySelector(".next-month-button").addEventListener("click", () => navigateMonth(habit.id, card, 1));

  return card;
}

//Editar nome do hábito (inline)
function enableInlineEdit(card) {
  const title = card.querySelector(".card-name");
  const input = card.querySelector(".card-name-input");

  input.value = title.textContent;
  title.classList.add("hidden");
  input.classList.remove("hidden");
  input.focus();
  input.select();

  const save = () => confirmEditName(card);

  input.addEventListener("blur", save, { once: true });
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      input.blur();
    } else if (e.key === "Escape") {
      input.removeEventListener("blur", save);
      cancelEditName(card);
    }
  });
}

function cancelEditName(card) {
  card.querySelector(".card-name").classList.remove("hidden");
  card.querySelector(".card-name-input").classList.add("hidden");
}

async function confirmEditName(card) {
  const habitId = card.dataset.habitId;
  const title = card.querySelector(".card-name");
  const input = card.querySelector(".card-name-input");
  const newName = input.value.trim();

  if (!newName || newName === title.textContent) {
    cancelEditName(card);
    return;
  }

  try {
    const response = await fetch(`${API_URL}/habits/${habitId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName }),
    });
    const data = await response.json();

    if (!response.ok) {
      alert(data.error || "Erro ao editar hábito.");
      cancelEditName(card);
      return;
    }

    title.textContent = data.name;
  } catch (error) {
    alert("Não foi possível conectar à API.");
  } finally {
    cancelEditName(card);
  }
}

//Calendário
async function loadCalendar(habitId, card) {
  if (!calendarState[habitId]) {
    const today = new Date();
    calendarState[habitId] = { year: today.getFullYear(), month: today.getMonth() + 1 };
  }
  const { year, month } = calendarState[habitId];

  try {
    const response = await fetch(`${API_URL}/habits/${habitId}/history?year=${year}&month=${month}`);
    const calendar = await response.json();

    card.querySelector(".calendar-current-month").textContent = calendar.month_name;

    const grid = card.querySelector(".calendar-grid");
    grid.innerHTML = "";

    const offset = calendar.days[0].weekday;
    for (let i = 0; i < offset; i++) {
      const empty = document.createElement("div");
      empty.classList.add("day-cell", "empty");
      grid.appendChild(empty);
    }

    calendar.days.forEach((day) => {
      const cell = document.createElement("button");
      cell.type = "button";
      cell.classList.add("day-cell");
      cell.textContent = day.day;

      if (day.completed) cell.classList.add("completed");

      if (day.today) {
        cell.classList.add("today");
        cell.title = "Marcar/desmarcar hoje";
        cell.addEventListener("click", () => toggleDay(habitId, card, day));
      } else if (day.future) {
        cell.classList.add("future");
        cell.disabled = true;
        cell.title = "Dia ainda não chegou";
      } else {
        cell.classList.add("past");
        cell.disabled = true;
        cell.title = day.completed ? "Concluído em " + day.date : "Não concluído";
      }

      grid.appendChild(cell);
    });
  } catch (error) {
    //Se não conseguir carregar o calendário, apenas mostra uma mensagem de erro no grid
  }
}

function navigateMonth(habitId, card, direction) {
  const state = calendarState[habitId];
  state.month += direction;
  if (state.month > 12) {
    state.month = 1;
    state.year += 1;
  } else if (state.month < 1) {
    state.month = 12;
    state.year -= 1;
  }
  loadCalendar(habitId, card);
}

async function toggleDay(habitId, card, day) {
  try {
    await fetch(`${API_URL}/records`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        habit_id: habitId,
        date: day.date,
        completed: !day.completed,
      }),
    });
    await updateStreakCard(habitId, card);
    loadCalendar(habitId, card);
  } catch (error) {
    alert("Não foi possível atualizar esse dia.");
  }
}

async function updateStreakCard(habitId, card) {
  try {
    const response = await fetch(`${API_URL}/habits/${habitId}/streak`);
    const data = await response.json();
    card.querySelector(".streak-number").textContent = data.current_streak;
  } catch (error) {
    //Mantém o valor antigo
  }
}

// Ações dos botões do card
async function markToday(habitId, card) {
  try {
    await fetch(`${API_URL}/records`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ habit_id: habitId, completed: true }),
    });
    await updateStreakCard(habitId, card);
    loadCalendar(habitId, card);
  } catch (error) {
    alert("Não foi possível marcar o hábito como feito.");
  }
}

async function deleteHabit(habitId) {
  if (!confirm("Tem certeza que deseja excluir este hábito?")) return;

  try {
    await fetch(`${API_URL}/habits/${habitId}`, { method: "DELETE" });
    delete calendarState[habitId];
    loadHabits();
  } catch (error) {
    alert("Não foi possível excluir o hábito.");
  }
}

// Inicialização
if (currentUser) {
  showAppScreen();
} else {
  showLoginScreen();
}
