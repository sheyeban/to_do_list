import { API_URL, getUserId } from "./main.js";

const userId = getUserId();
if (!userId) {
    window.location.href = "index.html";
}

const inputs = document.querySelectorAll(".form_area .input_area");
const currentPassInput = inputs[0];
const newPassInput = inputs[1];
const repeatPassInput = inputs[2];
const saveBtn = document.querySelector(".btn_save");

let currentUser = null;

async function loadCurrentUser() {
    const res = await fetch(`${API_URL}/users/${userId}`);
    if (res.ok) {
        currentUser = await res.json();
    }
}

saveBtn.addEventListener("click", async () => {
    if (!currentUser) return;

    const currentPassword = currentPassInput.value;
    const newPassword = newPassInput.value;
    const repeatPassword = repeatPassInput.value;

    if (!currentPassword || !newPassword || !repeatPassword) {
        alert("Заполни все поля!");
        return;
    }

    if (newPassword !== repeatPassword) {
        alert("Новые пароли не совпадают!");
        return;
    }

    const verifyRes = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            login: currentUser.login,
            password: currentPassword
        })
    });

    if (!verifyRes.ok) {
        alert("Текущий пароль введён неверно!");
        return;
    }

    const updateRes = await fetch(`${API_URL}/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            role_id: currentUser.role_id,
            login: currentUser.login,
            password: newPassword
        })
    });

    if (updateRes.ok) {
        alert("Пароль успешно изменён!");
        window.location.href = currentUser.role_id === 2 ? "profile_admin.html" : "profile.html";
    } else {
        alert("Ошибка при изменении пароля!");
    }
});

loadCurrentUser();