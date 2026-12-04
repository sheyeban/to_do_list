import { API_URL, getUserId } from "./main.js";

const currentUserId = getUserId();
if (!currentUserId) {
    window.location.href = "index.html";
}

const params = new URLSearchParams(window.location.search);
const targetUserId = Number(params.get("id"));

if (!targetUserId) {
    window.location.href = "admin_panel.html";
}

const headerBlock = document.querySelector(".block_header");
const idInput = document.querySelector("#id_input");
const loginInput = document.querySelector("#login_input");
const roleInput = document.querySelector("#role_input");
const fullNameInput = document.querySelector("#fullname_input");
const ageInput = document.querySelector("#age_input");
const cityInput = document.querySelector("#city_input");
const deptInput = document.querySelector("#department_input");

const allInputs = document.querySelectorAll(".col_info .info_input");
const editBtns = document.querySelectorAll(".col_edit .edit_icon_btn");
const saveBtn = document.querySelector(".btn_save");
const deleteBtn = document.querySelector(".btn_delete");

let loadedUser = null;

allInputs.forEach((input, index) => {
    input.readOnly = true;
    if (editBtns[index]) {
        editBtns[index].addEventListener("click", () => {
            if (index === 0) return;
            input.readOnly = false;
            input.focus();
        });
    }
});

async function loadUserData() {
    const res = await fetch(`${API_URL}/users/${targetUserId}`);
    if (!res.ok) {
        alert("Пользователь не найден!");
        window.location.href = "admin_panel.html";
        return;
    }

    loadedUser = await res.json();

    headerBlock.textContent = loadedUser.login;
    idInput.value = loadedUser.id;
    loginInput.value = loadedUser.login;
    roleInput.value = loadedUser.role_id === 2 ? "Admin" : "User";

    const savedExtra = JSON.parse(localStorage.getItem(`user_info_${targetUserId}`) || "{}");
    fullNameInput.value = savedExtra.fullName || "";
    ageInput.value = savedExtra.age || "";
    cityInput.value = savedExtra.city || "";
    deptInput.value = savedExtra.department || "";
}

saveBtn.addEventListener("click", async () => {
    if (!loadedUser) return;

    const newLogin = loginInput.value.trim();
    const roleText = roleInput.value.trim().toLowerCase();

    if (!newLogin) {
        alert("Логин не может быть пустым!");
        return;
    }

    const newRoleId = (roleText === "admin" || roleText === "2") ? 2 : 1;

    const response = await fetch(`${API_URL}/users/${targetUserId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            role_id: newRoleId,
            login: newLogin,
            password: loadedUser.password || ""
        })
    });

    localStorage.setItem(
        `user_info_${targetUserId}`,
        JSON.stringify({
            fullName: fullNameInput.value.trim(),
            age: ageInput.value.trim(),
            city: cityInput.value.trim(),
            department: deptInput.value.trim()
        })
    );

    if (response.ok) {
        alert("Данные пользователя сохранены!");
        window.location.href = "admin_panel.html";
    } else {
        alert("Ошибка при сохранении!");
    }
});

deleteBtn.addEventListener("click", async () => {
    if (targetUserId === currentUserId) {
        alert("Нельзя удалить самого себя!");
        return;
    }

    if (!confirm(`Удалить пользователя ${loadedUser.login}?`)) return;

    const response = await fetch(`${API_URL}/users/${targetUserId}`, {
        method: "DELETE"
    });

    if (response.ok) {
        localStorage.removeItem(`user_info_${targetUserId}`);
        window.location.href = "admin_panel.html";
    } else {
        alert("Ошибка при удалении!");
    }
});

loadUserData();