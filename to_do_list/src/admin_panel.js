import { API_URL, getUserId } from "./main.js";

const currentUserId = getUserId();
if (!currentUserId) {
    window.location.href = "index.html";
}

const idList = document.querySelector(".col_id .col_list");
const loginList = document.querySelector(".col_login .col_list");
const roleList = document.querySelector(".col_role .col_list");
const editList = document.querySelector(".col_edit .col_list");

async function loadUsers() {
    const meRes = await fetch(`${API_URL}/users/${currentUserId}`);
    if (meRes.ok) {
        const me = await meRes.json();
        if (me.role_id !== 2) {
            alert("Доступ запрещён: нужны права администратора!");
            window.location.href = "my_tasks.html";
            return;
        }
    }

    const response = await fetch(`${API_URL}/users`);
    const users = await response.json();

    idList.innerHTML = "";
    loginList.innerHTML = "";
    roleList.innerHTML = "";
    editList.innerHTML = "";

    for (const user of users) {
        const roleName = user.role_id === 2 ? "Admin" : "User";

        idList.insertAdjacentHTML("beforeend", `<div class="cell">${user.id}</div>`);
        loginList.insertAdjacentHTML("beforeend", `<div class="cell">${user.login}</div>`);
        roleList.insertAdjacentHTML("beforeend", `<div class="cell">${roleName}</div>`);

        editList.insertAdjacentHTML(
            "beforeend",
            `
            <div class="action_row">
                <a href="user_edit.html?id=${user.id}" class="btn_edit">⚙️</a>
                <button type="button" class="btn_delete" data-id="${user.id}">🗑️</button>
            </div>
            `
        );

        const addedRow = editList.lastElementChild;
        const deleteBtn = addedRow.querySelector(".btn_delete");

        deleteBtn.addEventListener("click", async () => {
            if (user.id === currentUserId) {
                alert("Нельзя удалить самого себя!");
                return;
            }

            if (!confirm(`Удалить пользователя ${user.login}?`)) return;

            const delRes = await fetch(`${API_URL}/users/${user.id}`, {
                method: "DELETE"
            });

            if (delRes.ok) {
                loadUsers();
            } else {
                alert("Ошибка при удалении пользователя!");
            }
        });
    }
}

loadUsers();