// STUDENT TASK MANAGER - VERSION 3.0

// Get today's date in local format
function getToday() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Load saved tasks
let tasks = [];

try {
    tasks = JSON.parse(localStorage.getItem("studentTasks")) || [];
} catch (error) {
    tasks = [];
}

// Preserve older tasks from previous project versions
tasks = tasks.map(function(task) {
    return {
        id: task.id || Date.now().toString() + Math.random(),
        name: task.name || "",
        completed: Boolean(task.completed),
        dueDate: task.dueDate || getToday()
    };
});

let selectedDate = getToday();
let currentFilter = "all";
let showAllDates = false;

let displayedMonth = new Date();
displayedMonth.setDate(1);

// HTML elements
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskDate = document.getElementById("taskDate");
taskForm.addEventListener("submit", addTask);
const taskList = document.getElementById("taskList");
const emptyMessage = document.getElementById("emptyMessage");

// Save tasks
function saveTasks() {
    localStorage.setItem("studentTasks", JSON.stringify(tasks));
}

// Format a date
function formatDate(dateString) {
    const parts = dateString.split("-");

    const date = new Date(
        Number(parts[0]),
        Number(parts[1]) - 1,
        Number(parts[2])
    );

    return date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

// Add task
function addTask(event) {

    event.preventDefault();

    const name = taskInput.value.trim();
    const dueDate = taskDate.value;

    if (name === "") {
        alert("Please enter a task!");
        return;
    }

    if (!dueDate) {
        alert("Please select a due date!");
        return;
    }

    const newTask = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        name: name,
        completed: false,
        dueDate: dueDate
    };

    tasks.push(newTask);

    selectedDate = dueDate;
    showAllDates = false;

    displayedMonth = new Date(
        Number(dueDate.split("-")[0]),
        Number(dueDate.split("-")[1]) - 1,
        1
    );

    taskInput.value = "";

    saveTasks();
    renderEverything();

    taskInput.focus();
}

// Complete or undo task
function toggleTask(id) {

    tasks = tasks.map(function(task) {

        if (task.id === id) {
            return {
                ...task,
                completed: !task.completed
            };
        }

        return task;

    });

    saveTasks();
    renderEverything();
}

// Delete task
function deleteTask(id) {

    tasks = tasks.filter(function(task) {
        return task.id !== id;
    });

    saveTasks();
    renderEverything();
}

// Filter tasks
function filterTasks(filter) {

    currentFilter = filter;

    document.querySelectorAll(".filter-button").forEach(function(button) {
        button.classList.toggle(
            "active",
            button.dataset.filter === filter
        );
    });

    displayTasks();
}

// Display tasks
function displayTasks() {

    taskList.innerHTML = "";

    let filteredTasks = tasks.filter(function(task) {

        const matchesDate =
            showAllDates || task.dueDate === selectedDate;

        const matchesStatus =
            currentFilter === "all" ||
            (currentFilter === "pending" && !task.completed) ||
            (currentFilter === "completed" && task.completed);

        return matchesDate && matchesStatus;
    });

    filteredTasks.forEach(function(task) {

        const li = document.createElement("li");
        li.className = "task-item";

        const name = document.createElement("span");
        name.className = "task-name";
        name.textContent = task.name;

        if (task.completed) {
            name.classList.add("done");
        }

        const due = document.createElement("span");
        due.className = "task-due";
        due.textContent = "Due: " + formatDate(task.dueDate);

        const completeBtn = document.createElement("button");
        completeBtn.type = "button";
        completeBtn.className = "complete-button";
        completeBtn.textContent = task.completed ? "Undo" : "Complete";

        completeBtn.addEventListener("click", function() {
            toggleTask(task.id);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "delete-button";
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", function() {
            deleteTask(task.id);
        });

        li.appendChild(name);
        li.appendChild(due);
        li.appendChild(completeBtn);
        li.appendChild(deleteBtn);

        taskList.appendChild(li);
    });

    emptyMessage.style.display =
        filteredTasks.length === 0 ? "block" : "none";

    if (filteredTasks.length === 0) {

        if (showAllDates) {
            emptyMessage.querySelector("h3").textContent =
                "No tasks found!";
        } else {
            emptyMessage.querySelector("h3").textContent =
                "No tasks for this date!";
        }

        emptyMessage.querySelector("p").textContent =
            "Add a task or select another date.";

    } else {

        emptyMessage.querySelector("h3").textContent = "No tasks yet!";

        emptyMessage.querySelector("p").textContent =
            "Add your first task and get productive.";
    }

    document.getElementById("taskDateHeading").textContent =
        showAllDates
            ? "Showing tasks from all dates"
            : "Tasks for " + formatDate(selectedDate);
}

// Update statistics
function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);

    document.getElementById("totalCount").textContent = total;

    document.getElementById("completedCount").textContent = completed;

    document.getElementById("pendingCount").textContent = pending;

    document.getElementById("progressPercentage").textContent =
        percentage + "%";

    document.getElementById("progressBar").style.width =
        percentage + "%";

    let message = "Start adding tasks!";

    if (total > 0 && percentage === 100) {
        message = "Amazing! All tasks completed! 🎉";
    } else if (total > 0) {
        message = completed + " out of " + total + " tasks completed. Keep going!";
    }

    document.getElementById("progressMessage").textContent = message;
}

// Display calendar
function displayCalendar() {

    const year = displayedMonth.getFullYear();
    const month = displayedMonth.getMonth();

    const monthName = displayedMonth.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric"
    });

    document.getElementById("monthYear").textContent = monthName;

    const calendarDays = document.getElementById("calendarDays");
    calendarDays.innerHTML = "";

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Empty spaces before first day
    for (let i = 0; i < firstDay; i++) {

        const empty = document.createElement("div");
        calendarDays.appendChild(empty);

    }

    // Calendar dates
    for (let day = 1; day <= daysInMonth; day++) {

        const dateString =
            year + "-" +
            String(month + 1).padStart(2, "0") + "-" +
            String(day).padStart(2, "0");

        const button = document.createElement("button");

        button.type = "button";
        button.className = "calendar-day";
        button.textContent = day;

        if (dateString === getToday()) {
            button.classList.add("today");
        }

        if (dateString === selectedDate) {
            button.classList.add("selected");
        }

        const hasTasks = tasks.some(function(task) {
            return task.dueDate === dateString;
        });

        if (hasTasks) {
            button.classList.add("has-tasks");
        }

        button.addEventListener("click", function() {

            selectedDate = dateString;
            showAllDates = false;

            taskDate.value = selectedDate;

            displayCalendar();
            displayTasks();

        });

        calendarDays.appendChild(button);
    }
}

// Update clock
function updateClock() {

    const now = new Date();

    document.getElementById("currentDate").textContent =
        now.toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });

    document.getElementById("currentTime").textContent =
        now.toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit"
        });
}

// Render everything
function renderEverything() {

    displayCalendar();
    displayTasks();
    updateStatistics();

}

// Previous month
document.getElementById("prevMonth").addEventListener("click", function() {

    displayedMonth.setMonth(displayedMonth.getMonth() - 1);

    displayCalendar();

});

// Next month
document.getElementById("nextMonth").addEventListener("click", function() {

    displayedMonth.setMonth(displayedMonth.getMonth() + 1);

    displayCalendar();

});

// Show all tasks
document.getElementById("showAllTasks").addEventListener("click", function() {

    showAllDates = true;

    displayTasks();

});

// Change selected due date using date input
taskDate.addEventListener("change", function() {

    if (!taskDate.value) return;

    selectedDate = taskDate.value;
    showAllDates = false;

    displayedMonth = new Date(
        Number(selectedDate.split("-")[0]),
        Number(selectedDate.split("-")[1]) - 1,
        1
    );

    renderEverything();

});

// Filter buttons
document.querySelectorAll(".filter-button").forEach(function(button) {

    button.addEventListener("click", function() {
        filterTasks(button.dataset.filter);
    });

});

// Start application
taskDate.value = selectedDate;

saveTasks();

updateClock();

setInterval(updateClock, 1000);

renderEverything();