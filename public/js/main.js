document.addEventListener("DOMContentLoaded", async () => {
    // Cargar header dinámicamente
    const headerContainer = document.createElement("div");
    document.body.prepend(headerContainer);
    const headerResponse = await fetch("../fragments/header.html");
    headerContainer.innerHTML = await headerResponse.text();

    initLanguageSelector();
    initLoginSystem();

    // Aplicar idioma guardado al cargar
    applyTranslations(localStorage.getItem("selectedLang") || "es");
});

function initLanguageSelector() {
    const customSelect = document.querySelector(".custom-select");
    if (!customSelect) return;
    const selectedImg = customSelect.querySelector(".selected img");
    const selectedText = customSelect.querySelector(".selected span");
    const options = customSelect.querySelectorAll(".option");

    const savedLang = localStorage.getItem("selectedLang") || "es";
    const option = document.querySelector(`.option[data-lang="${savedLang}"]`);
    if (option) {
        selectedImg.src = option.querySelector("img").src;
        selectedText.textContent = option.querySelector("span").textContent;
    }

    customSelect.addEventListener("click", () => customSelect.classList.toggle("active"));
    options.forEach(option => {
        option.addEventListener("click", e => {
            e.stopPropagation();
            const lang = option.dataset.lang;
            selectedImg.src = option.querySelector("img").src;
            selectedText.textContent = option.querySelector("span").textContent;
            localStorage.setItem("selectedLang", lang);
            customSelect.classList.remove("active");

            // 👇 Aplicar traducción al instante
            applyTranslations(lang);

            // >>> DISPARAR EVENTO GLOBAL <<<
            document.dispatchEvent(new Event("languageChanged"));
        });
    });
    document.addEventListener("click", e => {
        if (!customSelect.contains(e.target)) customSelect.classList.remove("active");
    });
}

// 🌐 Traducciones por idioma
const translations = {
    es: {
        welcomeText: "Bienvenido al Salón de la Fama",
        buttonText: "Entrar",
        footerText: "Todos los derechos reservados © 2025"
    },
    en: {
        welcomeText: "Welcome to the Hall of Fame",
        buttonText: "Enter",
        footerText: "All rights reserved © 2025"
    }
};

// 🔄 Función que aplica los textos traducidos
function applyTranslations(lang) {
    const dict = translations[lang] || translations.es;
    document.querySelectorAll("[data-translate]").forEach(el => {
        const key = el.getAttribute("data-translate");
        if (dict[key]) el.textContent = dict[key];
    });
}

function initLoginSystem() {
    const userIcon = document.getElementById("userIcon");
    const userName = document.getElementById("userName");
    const logoutBtn = document.getElementById("logoutBtn");
    const modalUserImg = document.getElementById("modalUserImg");
    const modalUserName = document.getElementById("modalUserName");
    const loginForm = document.getElementById("loginForm");
    const loginError = document.getElementById("loginError");

    if (!userIcon || !loginForm) return;

    const loggedUser = JSON.parse(localStorage.getItem("loggedUser"));

    // ---------------------------------------------------------
    //    EXPIRACIÓN AUTOMÁTICA DE SESIÓN (12 HORAS)
    // ---------------------------------------------------------
    if (loggedUser) {
        const now = Date.now();
        const diff = now - (loggedUser.loginTime || 0);

        // 12 horas = 43,200,000 ms
        if (diff > 43200000) {
            localStorage.removeItem("loggedUser");
            location.reload();
            return;
        }
    }
    // ---------------------------------------------------------

    if (loggedUser) {
        userIcon.querySelector("img").src = loggedUser.imagen || "../public/img/player.png";
        userName.textContent = loggedUser.usu_jugador || loggedUser.nombre || "";
        userName.style.display = "inline";
    }

    userIcon.addEventListener("click", () => {
        const userData = JSON.parse(localStorage.getItem("loggedUser"));
        const modal = new bootstrap.Modal(document.getElementById(userData ? "userModal" : "loginModal"));
        if (userData) {
            modalUserImg.src = userData.imagen || "../public/img/player.png";
            modalUserName.textContent = userData.usu_jugador || userData.nombre || "Usuario";
        }
        modal.show();
    });

    loginForm.addEventListener("submit", async e => {
        e.preventDefault();
        loginError.style.display = "none";
        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        try {
            const response = await fetch(`${API_BASE}/api/Jugador/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ Email: email, Password: password })
            });

            const text = await response.text();
            let data;
            try { data = text ? JSON.parse(text) : {}; } catch { data = { mensaje: text }; }

            if (!response.ok) {
                const msg = data && (data.mensaje || data.message) ? (data.mensaje || data.message) : "Credenciales incorrectas";
                throw new Error(msg);
            }

            if (!data || !data.usuario) throw new Error("Respuesta inválida del servidor");

            localStorage.setItem("loggedUser", JSON.stringify({
                usu_jugador: data.usuario,
                id: data.id || null,
                nombre: data.usuario,
                email: email,
                imagen: "../public/img/player.png",

                // >>> TIEMPO DEL LOGIN (PARA EXPIRACIÓN)
                loginTime: Date.now()
            }));

            bootstrap.Modal.getInstance(document.getElementById("loginModal")).hide();
            location.reload();

        } catch (err) {
            loginError.textContent = err.message || "Error al iniciar sesión";
            loginError.style.display = "block";
        }
    });

    if (logoutBtn) {
        logoutBtn.addEventListener("click", () => {
            localStorage.removeItem("loggedUser");
            location.reload();
        });
    }
}
