export const API_URL = "http://127.0.0.1:3000";

export function getUserId() {
    return Number(localStorage.getItem("user_id"));
}

const loginBtn = document.querySelector(".log_in");

if (loginBtn) {
    loginBtn.addEventListener("click", async () => {
        const login = document.querySelector(".login").value.trim();
        const password = document.querySelector(".password").value.trim();

        if (!login || !password) {
            alert("Введите логин и пароль!");
            return;
        }

        const response = await fetch(`${API_URL}/log_in`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ login, password })
        });

        if (response.ok) {
            const user = await response.json();

            localStorage.setItem("user_id", user.id);
            localStorage.setItem("role_id", user.role_id);
            localStorage.setItem("login", user.login);

            window.location.href = "my_tasks.html";
        } else {
            alert("Неверный логин или пароль!");
        }
    });
}
