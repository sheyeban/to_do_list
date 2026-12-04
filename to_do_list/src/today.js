import { API_URL, getUserId } from "./main.js";

const userId = getUserId();
if (!userId) {
    window.location.href = "index.html";
}

const contentArea = document.querySelector(".content_area");

function getTodayDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

async function loadTodayTasks() {
    const response = await fetch(`${API_URL}/tasks`);
    const allTasks = await response.json();

    const todayStr = getTodayDate();

    const todayTasks = allTasks.filter(
        task => task.user_id === userId && task.deadline === todayStr && task.status_id !== 2
    );

    contentArea.innerHTML = `<div class="block_header">Today tasks</div>`;

    if (todayTasks.length === 0) {
        contentArea.insertAdjacentHTML(
            "beforeend",
            `<p style="color: #64748b; text-align: center; margin-top: 40px;">Everything is done! Chill</p>`
        );
        return;
    }

    for (const task of todayTasks) {
        contentArea.insertAdjacentHTML(
            "beforeend",
            `
            <div class="task_item">
                <div class="task_title">
                    <span class="title">${task.name}</span>
                    <span class="deadline">${task.deadline}</span>
                </div>
                <div class="task_item_inside">
                    <input class="input_area" type="text" value="${task.description}" readonly>
                    <input class="status" type="checkbox">
                </div>
            </div>
            `
        );

        const addedItem = contentArea.lastElementChild;
        const checkbox = addedItem.querySelector(".status");

        checkbox.addEventListener("change", async () => {
            if (!checkbox.checked) return;

            await fetch(`${API_URL}/tasks/${task.id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: task.name,
                    description: task.description,
                    deadline: task.deadline,
                    status_id: 2
                })
            });

            loadTodayTasks();
        });
    }
}

loadTodayTasks();