/**
 * CONFIGURAÇÃO DE INTEGRAÇÃO (GOOGLE FORMS E/OU BACKEND PRÓPRIO)
 *
 * 1. Para integrar com o Google Forms:
 *    - Crie o formulário no Google Forms com as 6 perguntas.
 *    - Clique em "Obter link preenchido automaticamente", preencha valores de teste e copie o link.
 *    - Cole a URL base terminando em /formResponse e mapeie os códigos entry.XXXX abaixo.
 *
 * 2. Para integrar com seu backend Python/Flask:
 *    - Preencha apiEndpoint (ex: "/api/pesquisa" ou "https://seu-dominio.pythonanywhere.com/api/pesquisa").
 */
const SURVEY_CONFIG = {
    googleFormUrl: "https://docs.google.com/forms/d/e/1FAIpQLSct3URcZLQehlZhhsUIJp0dcPFAsz3PzfhGqBjl1E956jnPIQ/formResponse", // Ex: "https://docs.google.com/forms/d/e/1FAIpQLSd.../formResponse"
    googleEntries: {
        atuacao: "entry.1765924286",      // Ex: "entry.111111111"
        erp: "entry.1817500848",          // Ex: "entry.222222222"
        desafios: "entry.554119855",     // Ex: "entry.333333333"
        prioridade: "entry.1760098363",   // Ex: "entry.444444444"
        investimento: "entry.611241554", // Ex: "entry.555555555"
        contato: "entry.224082678"       // Ex: "entry.666666666"
    },
    apiEndpoint: ""     // Ex: "/api/pesquisa"
};

// Contagem de visitas própria: sem cookies e sem identificar quem visita
fetch("https://gutierrezasd.pythonanywhere.com/coletar", {
    method: "POST",
    keepalive: true,
    credentials: "omit",
    body: JSON.stringify({
        pagina: location.pathname,
        referrer: document.referrer,
        parametros: location.search,
        tela: screen.width + "x" + screen.height
    })
}).catch(() => {});

// Alternância de tema claro / escuro
const themeToggle = document.getElementById("theme-toggle");
const root = document.documentElement;
const savedTheme = localStorage.getItem("nucleobi_theme");
if (savedTheme) {
    root.setAttribute("data-theme", savedTheme);
}

themeToggle.addEventListener("click", () => {
    const current = root.getAttribute("data-theme");
    const isDarkSystem = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next = current
        ? (current === "dark" ? "light" : "dark")
        : (isDarkSystem ? "light" : "dark");
    root.setAttribute("data-theme", next);
    localStorage.setItem("nucleobi_theme", next);
});

// Limite de até 2 checkboxes na pergunta 3
const desafiosInputs = document.querySelectorAll('input[name="desafios"]');
const limitNotice = document.getElementById("limit-notice");

desafiosInputs.forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
        const checked = document.querySelectorAll('input[name="desafios"]:checked');
        if (checked.length > 2) {
            checkbox.checked = false;
            limitNotice.classList.add("visible");
        } else if (checked.length < 2) {
            limitNotice.classList.remove("visible");
        }
    });
});

// Submissão do formulário
const form = document.getElementById("market-survey-form");
const submitBtn = document.getElementById("submit-btn");
const successBox = document.getElementById("success-box");
const summaryPreview = document.getElementById("summary-preview");
const resetBtn = document.getElementById("reset-btn");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const atuacao = form.querySelector('input[name="atuacao"]:checked')?.value || "";
    const erp = form.erp.value.trim();
    const desafios = Array.from(form.querySelectorAll('input[name="desafios"]:checked')).map(el => el.value);
    const prioridade = form.querySelector('input[name="prioridade"]:checked')?.value || "";
    const investimento = form.querySelector('input[name="investimento"]:checked')?.value || "";
    const contato = form.contato.value.trim();

    if (!atuacao || !erp || desafios.length === 0 || !prioridade) {
        alert("Por favor, responda às perguntas obrigatórias (1 a 4) antes de enviar.");
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Enviando...";

    const payload = {
        timestamp: new Date().toISOString(),
        atuacao,
        erp,
        desafios,
        prioridade,
        investimento,
        contato
    };

    try {
        // 1. Envio silencioso para Google Forms (se configurado)
        if (SURVEY_CONFIG.googleFormUrl && SURVEY_CONFIG.googleEntries.atuacao) {
            const formData = new URLSearchParams();
            formData.append(SURVEY_CONFIG.googleEntries.atuacao, atuacao);
            formData.append(SURVEY_CONFIG.googleEntries.erp, erp);
            desafios.forEach(d => formData.append(SURVEY_CONFIG.googleEntries.desafios, d));
            formData.append(SURVEY_CONFIG.googleEntries.prioridade, prioridade);
            if (investimento && SURVEY_CONFIG.googleEntries.investimento) {
                formData.append(SURVEY_CONFIG.googleEntries.investimento, investimento);
            }
            if (contato && SURVEY_CONFIG.googleEntries.contato) {
                formData.append(SURVEY_CONFIG.googleEntries.contato, contato);
            }

            await fetch(SURVEY_CONFIG.googleFormUrl, {
                method: "POST",
                mode: "no-cors",
                headers: { "Content-Type": "application/x-www-form-urlencoded" },
                body: formData.toString()
            });
        }

        // 2. Envio para backend próprio Python/Flask (se configurado)
        if (SURVEY_CONFIG.apiEndpoint) {
            const response = await fetch(SURVEY_CONFIG.apiEndpoint, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });
            if (!response.ok) throw new Error(`Falha no envio: HTTP ${response.status}`);
        }

        // 3. Backup local no navegador para testes/demonstração
        const historico = JSON.parse(localStorage.getItem("nucleobi_respostas") || "[]");
        historico.push(payload);
        localStorage.setItem("nucleobi_respostas", JSON.stringify(historico));

        // Informa com transparência se a resposta foi enviada ou ficou apenas neste navegador.
        const deliveryStatus = document.getElementById("delivery-status");
        const externalConfigured = Boolean(SURVEY_CONFIG.apiEndpoint || (SURVEY_CONFIG.googleFormUrl && SURVEY_CONFIG.googleEntries.atuacao));
        deliveryStatus.textContent = externalConfigured
            ? "Sua resposta foi encaminhada pela integração configurada."
            : "Atenção: esta página está em modo de demonstração. A resposta foi salva somente neste navegador e não foi enviada à equipe.";

        // Exibe resumo da resposta
        summaryPreview.innerHTML = `
          <p><strong>Área:</strong> ${escapeHtml(atuacao)}</p>
          <p><strong>Sistema:</strong> ${escapeHtml(erp)}</p>
          <p><strong>Desafios:</strong> ${escapeHtml(desafios.join(" • "))}</p>
          <p><strong>Prioridade:</strong> ${escapeHtml(prioridade)}</p>
          ${investimento ? `<p><strong>Faixa de investimento:</strong> ${escapeHtml(investimento)}</p>` : ""}
          ${contato ? `<p><strong>Contato:</strong> ${escapeHtml(contato)}</p>` : ""}
        `;

        form.style.display = "none";
        successBox.classList.add("visible");
    } catch (err) {
        alert("Não foi possível enviar agora. Verifique sua conexão e tente novamente.");
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = "Enviar respostas";
    }
});

resetBtn.addEventListener("click", () => {
    form.reset();
    limitNotice.classList.remove("visible");
    successBox.classList.remove("visible");
    form.style.display = "block";
});

function escapeHtml(str) {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

