(() => {
  const options = document.querySelector("#update-options");
  const preview = document.querySelector("#update-plan");
  const command = preview.querySelector("[data-update-command]");
  const { source, discover, prune } = options.elements;

  function renderPlan() {
    command.replaceChildren("npx skills update -p -y");
    for (const input of options.elements) {
      if (!input.checked) continue;
      const flag = document.createElement("span");
      flag.textContent = input.value;
      command.append(" ", flag);
    }

    const changes = [];
    function showOutcome(skill, changing, action, fallback) {
      const output = preview.querySelector(`[data-outcome-for="${skill}"]`);
      output.textContent = changing ? action : fallback;
      output.dataset.action = changing ? action : "";
      if (changing) changes.push(`${action} ${skill}`);
    }

    showOutcome("outline", discover.checked, "Install", "Skip");
    showOutcome("style-v1", prune.checked, "Remove", "Keep");
    showOutcome("lint", !source.checked, "Update", "Out of scope");
    preview.querySelector("[data-change-count]").textContent =
      `${changes.length} ${changes.length === 1 ? "change" : "changes"}`;
    preview.querySelector("[data-change-summary]").textContent =
      changes.length ? ` · ${changes.join(", ")}.` : "";
  }

  options.addEventListener("change", renderPlan);
  window.addEventListener("pageshow", renderPlan);
  renderPlan();
  options.hidden = false;
})();
