let loginInput = document.querySelector(".login");
let passwordInput = document.querySelector(".password");
let signUpBtn = document.querySelector(".sign_up");

signUpBtn.addEventListener("click", async () => {
    let login = loginInput.value;
    let password = passwordInput.value;

    let response = await fetch("http://127.0.0.1:3000/sign_up", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            login: login,
            password: password
        })
    });

    if (response.ok) {
        alert("Регистрация прошла успешно!");
        window.location.href = "index.html";
    } else {
        alert("Ошибка при регистрации!");
    }
});