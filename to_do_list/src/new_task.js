import { API_URL, getUserId } from "./main.js";

const userId = getUserId();
if (!userId) {
    window.location.href = "index.html";
}

const inputs = document.querySelectorAll(".task_info .input_area");
const nameInput = inputs[0];
const descInput = inputs[1];
const deadlineInput = inputs[2];

const saveBtn = document.querySelector(".save");
const cancelBtn = document.querySelector(".delete");

saveBtn.addEventListener("click", async () => {
    const name = nameInput.value.trim();
    const description = descInput.value.trim();
    const deadline = deadlineInput.value.trim();

    if (!name || !deadline) {
        alert("Заполни название и дедлайн!");
        return;
    }

    const response = await fetch(`${API_URL}/tasks`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            user_id: userId,
            name: name,
            description: description,
            deadline: deadline
        })
    });

    if (response.ok) {
        alert("Задача создана!");
        window.location.href = "my_tasks.html";
    } else {
        alert("Ошибка при создании задачи!");
    }
});

cancelBtn.addEventListener("click", () => {
    window.location.href = "my_tasks.html";
});