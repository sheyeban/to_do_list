import { API_URL, getUserId } from "./main.js";

const userId = getUserId();
if (!userId) {
    window.location.href = "index.html";
}

const inProgressBox = document.querySelector(".in_progress");
const doneBox = document.querySelector(".done");

const taskHeader = document.querySelector(".task_info .block_header");
const inputs = document.querySelectorAll(".task_info .input_area");
const nameInput = inputs[0];
const descInput = inputs[1];
const deadlineInput = inputs[2];
const statusSelect = inputs[3];

const saveBtn = document.querySelector(".save");
const deleteBtn = document.querySelector(".delete");

let selectedTaskId = null;

const statusToValue = { 1: "in_progress", 2: "done", 3: "overdue" };
const valueToStatus = { in_progress: 1, done: 2, overdue: 3 };

async function loadTasks() {
    const response = await fetch(`${API_URL}/tasks`);
    const allTasks = await response.json();

    const myTasks = allTasks.filter(task => task.user_id === userId);

    inProgressBox.innerHTML = `<div class="block_header">In progress</div>`;
    doneBox.innerHTML = `<div class="block_header">Done</div>`;

    for (const task of myTasks) {
        const isDone = task.status_id === 2;
        const targetBox = isDone ? doneBox : inProgressBox;
        const infoClass = isDone ? "done_info" : "prog_info";

        targetBox.insertAdjacentHTML(
            "beforeend",
            `
            <div class="task_item" data-id="${task.id}">
                <span class="${infoClass}">${task.name}</span>
                <div class="task_right">
                    <span class="${infoClass}">${task.deadline}</span>
                    <input class="status" type="checkbox" ${isDone ? "checked" : ""}>
                </div>
            </div>
            `
        );

        const addedItem = targetBox.lastElementChild;

        addedItem.addEventListener("click", (e) => {
            if (e.target.classList.contains("status")) return;
            selectTask(task);
        });

        const checkbox = addedItem.querySelector(".status");
        checkbox.addEventListener("change", async () => {
            const newStatusId = checkbox.checked ? 2 : 1;
            await fetch(`${API_URL}/tasks/${task.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: task.name,
                    description: task.description,
                    deadline: task.deadline,
                    status_id: newStatusId
                })
            });
            loadTasks();
        });
    }
}

function selectTask(task) {
    selectedTaskId = task.id;
    taskHeader.textContent = task.name;
    nameInput.value = task.name;
    descInput.value = task.description;
    deadlineInput.value = task.deadline;
    statusSelect.value = statusToValue[task.status_id] || "in_progress";
}

saveBtn.addEventListener("click", async () => {
    if (!selectedTaskId) {
        alert("Сначала выбери задачу из списка слева!");
        return;
    }

    const response = await fetch(`${API_URL}/tasks/${selectedTaskId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            name: nameInput.value.trim(),
            description: descInput.value.trim(),
            deadline: deadlineInput.value.trim(),
            status_id: valueToStatus[statusSelect.value]
        })
    });

    if (response.ok) {
        alert("Задача сохранена!");
        loadTasks();
    } else {
        alert("Ошибка при сохранении");
    }
});

deleteBtn.addEventListener("click", async () => {
    if (!selectedTaskId) {
        alert("Сначала выбери задачу из списка слева!");
        return;
    }

    const response = await fetch(`${API_URL}/tasks/${selectedTaskId}`, {
        method: "DELETE"
    });

    if (response.ok) {
        selectedTaskId = null;
        taskHeader.textContent = "Task Name";
        nameInput.value = "";
        descInput.value = "";
        deadlineInput.value = "";
        loadTasks();
    } else {
        alert("Ошибка при удалении");
    }
});

loadTasks();