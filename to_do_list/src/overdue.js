import { API_URL, getUserId } from "./main.js";

const userId = getUserId();
if (!userId) {
    window.location.href = "index.html";
}

const days3Box = document.querySelector(".days_3");
const week1Box = document.querySelector(".week_1");
const month1Box = document.querySelector(".month_1");
const contentArea = document.querySelector(".content_area");

function getOverdueDays(deadlineStr) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [year, month, day] = deadlineStr.split("-").map(Number);
    const deadlineDate = new Date(year, month - 1, day);
    deadlineDate.setHours(0, 0, 0, 0);

    const diffMs = today - deadlineDate;
    return Math.floor(diffMs / (1000 * 60 * 60 * 24));
}

async function loadOverdueTasks() {
    const response = await fetch(`${API_URL}/tasks`);
    const allTasks = await response.json();

    const overdueTasks = allTasks.filter(task => {
        if (task.user_id !== userId || task.status_id === 2) return false;
        return getOverdueDays(task.deadline) >= 1;
    });

    days3Box.innerHTML = `<div class="group_header">More than 3 days</div>`;
    week1Box.innerHTML = `<div class="group_header">More than 1 week</div>`;
    month1Box.innerHTML = `<div class="group_header">More than 1 month</div>`;

    const oldEmptyMsg = contentArea.querySelector(".empty-msg");
    if (oldEmptyMsg) oldEmptyMsg.remove();

    if (overdueTasks.length === 0) {
        days3Box.style.display = "none";
        week1Box.style.display = "none";
        month1Box.style.display = "none";
        contentArea.insertAdjacentHTML(
            "beforeend",
            `<p class="empty-msg" style="color: #64748b; text-align: center; margin-top: 40px;">Nothing overdue! You're on fire!</p>`
        );
        return;
    }

    let countDays3 = 0;
    let countWeek1 = 0;
    let countMonth1 = 0;

    for (const task of overdueTasks) {
        const diffDays = getOverdueDays(task.deadline);

        let targetBox = days3Box;
        if (diffDays > 30) {
            targetBox = month1Box;
            countMonth1++;
        } else if (diffDays > 7) {
            targetBox = week1Box;
            countWeek1++;
        } else {
            targetBox = days3Box;
            countDays3++;
        }

        targetBox.insertAdjacentHTML(
            "beforeend",
            `
            <div class="task_item">
                <span class="task_info">${task.name}</span>
                <div class="task_right">
                    <span class="task_info">${task.deadline}</span>
                    <input class="status" type="checkbox">
                </div>
            </div>
            `
        );

        const addedItem = targetBox.lastElementChild;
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

            loadOverdueTasks();
        });
    }

    days3Box.style.display = countDays3 > 0 ? "" : "none";
    week1Box.style.display = countWeek1 > 0 ? "" : "none";
    month1Box.style.display = countMonth1 > 0 ? "" : "none";
}

loadOverdueTasks();