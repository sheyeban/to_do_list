import { API_URL, getUserId } from "./main.js";

const userId = getUserId();
if (!userId) {
    window.location.href = "index.html";
}

const isAdminPage = window.location.pathname.includes("profile_admin.html");
const headers1 = document.querySelectorAll(".user_info .block_header_1");

const loginBlock = headers1[0];
const roleBlock = headers1[1];

const totalBlock = headers1[headers1.length - 3];
const doneBlock = headers1[headers1.length - 2];
const overdueBlock = headers1[headers1.length - 1];

const logoutBtn = document.querySelector(".block_header_2");

function isOverdue(task) {
    if (task.status_id === 2) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [year, month, day] = task.deadline.split("-").map(Number);
    const deadlineDate = new Date(year, month - 1, day);
    deadlineDate.setHours(0, 0, 0, 0);

    return deadlineDate < today;
}

async function loadProfile() {
    const userRes = await fetch(`${API_URL}/users/${userId}`);
    if (userRes.ok) {
        const user = await userRes.json();

        if (user.role_id === 2 && !isAdminPage) {
            window.location.href = "profile_admin.html";
            return;
        }
        if (user.role_id !== 2 && isAdminPage) {
            window.location.href = "profile.html";
            return;
        }

        loginBlock.textContent = user.login;
        roleBlock.textContent = user.role_id === 2 ? "Admin" : "User";
    }

    const tasksRes = await fetch(`${API_URL}/tasks`);
    if (tasksRes.ok) {
        const allTasks = await tasksRes.json();
        const myTasks = allTasks.filter(t => t.user_id === userId);

        const totalCount = myTasks.length;
        const doneCount = myTasks.filter(t => t.status_id === 2).length;
        const overdueCount = myTasks.filter(t => isOverdue(t)).length;

        totalBlock.textContent = `Total ${totalCount}`;
        doneBlock.textContent = `Done ${doneCount}`;
        overdueBlock.textContent = `Overdue ${overdueCount}`;
    }
}

logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("user_id");
    localStorage.removeItem("role_id");
    localStorage.removeItem("login");
    window.location.href = "index.html";
});

loadProfile();