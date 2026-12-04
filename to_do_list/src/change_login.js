import { API_URL, getUserId } from "./main.js";

const userId = getUserId();
if (!userId) {
    window.location.href = "index.html";
}

const inputs = document.querySelectorAll(".form_area .input_area");
const currentLoginInput = inputs[0];
const newLoginInput = inputs[1];
const passwordInput = inputs[2];
const saveBtn = document.querySelector(".btn_save");

let currentUser = null;

async function loadCurrentUser() {
    const res = await fetch(`${API_URL}/users/${userId}`);
    if (res.ok) {
        currentUser = await res.json();
        currentLoginInput.value = currentUser.login;
    }
}

saveBtn.addEventListener("click", async () => {
    if (!currentUser) return;

    const currentLogin = currentLoginInput.value.trim();
    const newLogin = newLoginInput.value.trim();
    const password = passwordInput.value;

    if (!currentLogin || !newLogin || !password) {
        alert("Заполни все поля!");
        return;
    }

    if (currentLogin !== currentUser.login) {
        alert("Текущий логин введён неверно!");
        return;
    }

    const verifyRes = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            login: currentUser.login,
            password: password
        })
    });

    if (!verifyRes.ok) {
        alert("Неверный пароль для подтверждения!");
        return;
    }

    const updateRes = await fetch(`${API_URL}/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            role_id: currentUser.role_id,
            login: newLogin,
            password: password
        })
    });

    if (updateRes.ok) {
        localStorage.setItem("login", newLogin);
        alert("Логин успешно изменён!");
        window.location.href = currentUser.role_id === 2 ? "profile_admin.html" : "profile.html";
    } else {
        alert("Ошибка при изменении логина (возможно, такой логин уже занят)!");
    }
});

loadCurrentUser();