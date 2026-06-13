const form = document.getElementById("recipe-form");
const ingredientsInput = document.getElementById("ingredients");
const resultBody = document.getElementById("result-body");
const resultStatus = document.getElementById("result-status");
const submitBtn = document.getElementById("submit-btn");
const btnLabel = submitBtn.querySelector(".btn-label");
const btnSpinner = submitBtn.querySelector(".btn-spinner");

document.getElementById("chip-row").addEventListener("click", (event) => {
  const chip = event.target.closest(".chip");
  if (!chip) return;
  ingredientsInput.value = chip.dataset.ingredients;
  ingredientsInput.focus();
});

function setLoading(isLoading) {
  submitBtn.disabled = isLoading;
  btnLabel.textContent = isLoading ? "Cooking…" : "Create recipe";
  btnSpinner.classList.toggle("hidden", !isLoading);
}

function showLoading() {
  resultStatus.textContent = "Generating your recipe";
  resultBody.innerHTML = `
    <div class="loading-state">
      <div class="loading-dots" aria-hidden="true">
        <span></span><span></span><span></span>
      </div>
      <p>Simmering ideas from your ingredients…</p>
    </div>`;
}

function showError(message) {
  resultStatus.textContent = "Something went wrong";
  resultBody.innerHTML = `<div class="error-state">${escapeHtml(message)}</div>`;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function formatRecipe(text) {
  const lines = text.trim().split("\n");
  let html = '<div class="recipe-content">';
  let inList = null;
  let tipLines = [];

  function closeList() {
    if (inList) {
      html += `</${inList}>`;
      inList = null;
    }
  }

  function flushTip() {
    if (tipLines.length) {
      html += `<div class="tip">${formatInline(tipLines.join(" "))}</div>`;
      tipLines = [];
    }
  }

  function formatInline(line) {
    return escapeHtml(line).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  }

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      closeList();
      continue;
    }

    const isTitle = line.startsWith("**") && line.endsWith("**") && !line.slice(2, -2).includes("**");
    const isSection = /^\*\*(Ingredients|Steps|Tip)\*\*$/i.test(line);
    const isBullet = line.startsWith("- ") || line.startsWith("• ");
    const isNumbered = /^\d+\.\s/.test(line);

    if (/^\*\*Tip\*\*$/i.test(line)) {
      closeList();
      flushTip();
      html += "<h4>Tip</h4>";
      continue;
    }

    if (isTitle && !isSection) {
      closeList();
      flushTip();
      html += `<h3>${formatInline(line.slice(2, -2))}</h3>`;
      continue;
    }

    if (/^\*\*Ingredients\*\*$/i.test(line)) {
      closeList();
      flushTip();
      html += "<h4>Ingredients</h4>";
      continue;
    }

    if (/^\*\*Steps\*\*$/i.test(line)) {
      closeList();
      flushTip();
      html += "<h4>Steps</h4>";
      continue;
    }

    if (isBullet) {
      if (inList !== "ul") {
        closeList();
        html += "<ul>";
        inList = "ul";
      }
      html += `<li>${formatInline(line.replace(/^[-•]\s*/, ""))}</li>`;
      continue;
    }

    if (isNumbered) {
      if (inList !== "ol") {
        closeList();
        html += "<ol>";
        inList = "ol";
      }
      html += `<li>${formatInline(line.replace(/^\d+\.\s*/, ""))}</li>`;
      continue;
    }

    closeList();
    if (html.includes("<h4>Tip</h4>") && !html.endsWith("</h4>")) {
      tipLines.push(line.replace(/^\*\*Tip\*\*:?\s*/i, ""));
    } else {
      html += `<p>${formatInline(line)}</p>`;
    }
  }

  closeList();
  flushTip();
  html += "</div>";
  return html;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const ingredients = ingredientsInput.value.trim();
  if (!ingredients) return;

  setLoading(true);
  showLoading();

  try {
    const response = await fetch("/recipe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ingredients }),
    });

    const data = await response.json();

    if (!response.ok) {
      showError(data.error || "Something went wrong.");
      return;
    }

    resultStatus.textContent = "Ready to cook";
    resultBody.innerHTML = formatRecipe(data.recipe);
  } catch {
    showError("Could not reach the server. Check your connection and try again.");
  } finally {
    setLoading(false);
  }
});
