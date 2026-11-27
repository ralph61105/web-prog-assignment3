// Key used to save the tasks in localStorage
const STORAGE_KEY = "daily-list-tasks";

// Elements from the page
const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const formMessage = document.getElementById("form-message");
const taskList = document.getElementById("task-list");
const emptyMessage = document.getElementById("empty-message");
const summary = document.getElementById("summary");
const filterButtons = document.querySelectorAll(".filter-button");
const clearDoneButton = document.getElementById("clear-done");

// App state: the list is always rendered from this array
let tasks = loadTasks();
let currentFilter = "all";

// ---------- Saving and loading ----------

function loadTasks() {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved === null) {
        return [];
    }

    try {
        const data = JSON.parse(saved);
        if (!Array.isArray(data)) {
            return [];
        }
        // Keep only items that look like tasks
        return data.filter(function (task) {
            return task && typeof task.text === "string" && typeof task.id === "number";
        });
    } catch (error) {
        return [];
    }
}

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// ---------- Changing the tasks ----------

function getNextId() {
    // reduce finds the biggest id, so two quick clicks never get the same id
    const biggest = tasks.reduce(function (max, task) {
        return task.id > max ? task.id : max;
    }, 0);
    return biggest + 1;
}

function addTask(text) {
    const cleanText = text.trim();

    if (cleanText === "") {
        showMessage("Please type a task before adding it.");
        return false;
    }

    tasks.push({
        id: getNextId(),
        text: cleanText,
        done: false
    });

    saveTasks();
    renderTasks();
    return true;
}

function toggleTask(id) {
    tasks = tasks.map(function (task) {
        if (task.id === id) {
            return { id: task.id, text: task.text, done: !task.done };
        }
        return task;
    });

    saveTasks();
    renderTasks();
}

function deleteTask(id) {
    tasks = tasks.filter(function (task) {
        return task.id !== id;
    });

    saveTasks();
    renderTasks();
}

function clearCompleted() {
    tasks = tasks.filter(function (task) {
        return !task.done;
    });

    saveTasks();
    renderTasks();
}

// ---------- Showing the tasks ----------

function getVisibleTasks() {
    if (currentFilter === "active") {
        return tasks.filter(function (task) {
            return !task.done;
        });
    }
    if (currentFilter === "done") {
        return tasks.filter(function (task) {
            return task.done;
        });
    }
    return tasks;
}

function createTaskItem(task) {
    const item = document.createElement("li");
    item.className = task.done ? "task done" : "task";
    item.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.id = "task-" + task.id;
    checkbox.checked = task.done;

    const label = document.createElement("label");
    label.htmlFor = checkbox.id;
    label.className = "task-text";
    label.textContent = task.text;

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-button";
    deleteButton.textContent = "✕";
    deleteButton.setAttribute("aria-label", "Delete " + task.text);

    item.append(checkbox, label, deleteButton);
    return item;
}

function renderTasks() {
    const visibleTasks = getVisibleTasks();

    // Empty the list, then build it again from the array
    taskList.innerHTML = "";
    visibleTasks.map(createTaskItem).forEach(function (item) {
        taskList.appendChild(item);
    });

    if (visibleTasks.length === 0) {
        emptyMessage.hidden = false;
        if (tasks.length === 0) {
            emptyMessage.textContent = "Nothing here. Add your first task above.";
        } else if (currentFilter === "done") {
            emptyMessage.textContent = "No completed tasks yet.";
        } else {
            emptyMessage.textContent = "All done. Nice work!";
        }
    } else {
        emptyMessage.hidden = true;
    }

    updateSummary();
}

function updateSummary() {
    const doneCount = tasks.filter(function (task) {
        return task.done;
    }).length;
    const leftCount = tasks.length - doneCount;

    if (tasks.length === 0) {
        summary.textContent = "No tasks yet.";
    } else {
        const word = leftCount === 1 ? "task" : "tasks";
        summary.textContent = leftCount + " " + word + " left · " + doneCount + " done";
    }

    clearDoneButton.disabled = doneCount === 0;
}

function showMessage(text) {
    formMessage.textContent = text;
    input.classList.add("input-error");
    input.focus();
}

function clearMessage() {
    formMessage.textContent = "";
    input.classList.remove("input-error");
}

function setFilter(filter) {
    currentFilter = filter;

    filterButtons.forEach(function (button) {
        const isActive = button.dataset.filter === filter;
        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    renderTasks();
}

// ---------- Events ----------

// Submitting the form covers both the Add button and the Enter key
form.addEventListener("submit", function (event) {
    event.preventDefault();

    if (addTask(input.value)) {
        input.value = "";
        clearMessage();
        input.focus();
    }
});

input.addEventListener("input", clearMessage);

// One listener on the list handles every task (event delegation)
taskList.addEventListener("change", function (event) {
    if (event.target.classList.contains("task-check")) {
        const id = Number(event.target.closest("li").dataset.id);
        toggleTask(id);
    }
});

taskList.addEventListener("click", function (event) {
    const button = event.target.closest(".delete-button");
    if (button) {
        const id = Number(button.closest("li").dataset.id);
        deleteTask(id);
    }
});

filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
        setFilter(button.dataset.filter);
    });
});

clearDoneButton.addEventListener("click", clearCompleted);

// First render when the page opens
renderTasks();
