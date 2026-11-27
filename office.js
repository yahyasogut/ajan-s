(function () {
  var floor = document.getElementById("floor");
  var dossier = document.getElementById("durum");
  var stamp = document.getElementById("stamp");
  var fallback = document.getElementById("fallback");
  var activeId = null;
  var previewId = null;
  var agents = [];

  var pins = {
    done: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.2 6.4 11 12.5 4.8" fill="none" stroke="#3d2912" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    wait: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 4.2v4.1l2.4 1.5" fill="none" stroke="#3d2912" stroke-width="1.8" stroke-linecap="round"/><circle cx="8" cy="8" r="5.2" fill="none" stroke="#3d2912" stroke-width="1.6"/></svg>',
    watch: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="2.2" fill="#3d2912"/><circle cx="8" cy="8" r="5.2" fill="none" stroke="#3d2912" stroke-width="1.6"/></svg>',
    hold: '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><rect x="4" y="7" width="8" height="6" rx="1" fill="none" stroke="#3d2912" stroke-width="1.6"/><path d="M6 7V5.2a2 2 0 0 1 4 0V7" fill="none" stroke="#3d2912" stroke-width="1.6"/></svg>'
  };

  var plant = '<svg class="plant" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V11" stroke="#2f6b45" stroke-width="1.6" fill="none"/><path d="M12 14c-3-1-5-4-5-7 3 0 5 2 5 5zM12 12c3-1 6-1 7-4-3 0-5 2-6 4z" fill="#3e8f5b"/></svg>';

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function shownId() {
    return previewId || activeId;
  }

  function markRooms() {
    var current = shownId();
    floor.querySelectorAll(".room").forEach(function (room) {
      var id = room.getAttribute("data-id");
      room.classList.toggle("is-shown", id === current);
      room.setAttribute("aria-pressed", id === activeId ? "true" : "false");
    });
  }

  function renderDossier() {
    var agent = agents.find(function (item) { return item.id === shownId(); });
    if (!agent) return;
    var locked = activeId === agent.id && !previewId;
    dossier.innerHTML =
      '<p class="kicker">' + escapeHtml(agent.role) + (locked ? " · sabit" : "") + "</p>" +
      "<h2>" + escapeHtml(agent.name) + "</h2>" +
      '<p class="when">Son kayıt ' + escapeHtml(agent.updated) + "</p>" +
      '<span class="chip st-' + escapeHtml(agent.status) + '"><i></i>' + escapeHtml(agent.statusLabel) + "</span>" +
      '<p class="summary">' + escapeHtml(agent.summary) + "</p>" +
      '<ul class="points">' +
      agent.points.map(function (point) { return "<li>" + escapeHtml(point) + "</li>"; }).join("") +
      "</ul>";
  }

  function paintRooms() {
    floor.innerHTML = agents.map(function (agent) {
      var pressed = agent.id === activeId ? "true" : "false";
      var shown = agent.id === shownId() ? " is-shown" : "";
      return (
        '<button class="room' + shown + '" type="button" data-id="' + escapeHtml(agent.id) + '" aria-pressed="' + pressed + '">' +
          '<span class="room-head"><span><span class="name">' + escapeHtml(agent.name) + "</span>" +
          '<span class="role">' + escapeHtml(agent.role) + "</span></span>" +
          '<span class="pin" title="' + escapeHtml(agent.statusLabel) + '">' + pins[agent.status] + "</span></span>" +
          '<span class="screen"><p>' + escapeHtml(agent.task) + "</p>" +
          '<span class="chip st-' + escapeHtml(agent.status) + '"><i></i>' + escapeHtml(agent.statusLabel) + "</span></span>" +
          plant + '<span class="lamp" aria-hidden="true"></span></button>'
      );
    }).join("");
  }

  function show(id, pin) {
    if (id === shownId() && (!pin || id === activeId)) {
      if (pin) previewId = null;
      return;
    }
    if (pin) {
      activeId = id;
      previewId = null;
    } else {
      previewId = id;
    }
    markRooms();
    renderDossier();
  }

  function bind() {
    floor.addEventListener("click", function (event) {
      var room = event.target.closest(".room");
      if (!room) return;
      show(room.getAttribute("data-id"), true);
    });
    floor.addEventListener("focusin", function (event) {
      var room = event.target.closest(".room");
      if (!room) return;
      show(room.getAttribute("data-id"), false);
    });
    floor.addEventListener("mouseover", function (event) {
      var room = event.target.closest(".room");
      if (!room || floor.contains(event.relatedTarget) && event.relatedTarget.closest(".room") === room) return;
      show(room.getAttribute("data-id"), false);
    });
    floor.addEventListener("mouseleave", function () {
      if (!previewId) return;
      previewId = null;
      markRooms();
      renderDossier();
    });
    floor.addEventListener("keydown", function (event) {
      var rooms = Array.prototype.slice.call(floor.querySelectorAll(".room"));
      var index = rooms.indexOf(document.activeElement);
      if (index < 0) return;
      var columns = window.matchMedia("(max-width: 680px)").matches ? 1 : window.matchMedia("(max-width: 980px)").matches ? 2 : 3;
      var next = index;
      if (event.key === "ArrowRight") next = Math.min(rooms.length - 1, index + 1);
      if (event.key === "ArrowLeft") next = Math.max(0, index - 1);
      if (event.key === "ArrowDown") next = Math.min(rooms.length - 1, index + columns);
      if (event.key === "ArrowUp") next = Math.max(0, index - columns);
      if (next !== index) {
        event.preventDefault();
        rooms[next].focus();
      }
    });
  }

  function start(data) {
    agents = data.agents;
    activeId = agents[0].id;
    if (stamp) stamp.textContent = "Son kayıt " + data.updatedLabel + ". Kaynak: " + data.source + ". Yatırım tavsiyesi değildir. Emir gönderilmedi.";
    if (fallback) fallback.remove();
    paintRooms();
    bind();
    markRooms();
    renderDossier();
  }

  fetch("agents.json")
    .then(function (response) { if (!response.ok) throw new Error("missing"); return response.json(); })
    .then(start)
    .catch(function () {
      dossier.querySelector(".summary").textContent = "Ajan kayıtları yüklenemedi. agents.json bu klasörde durmalı.";
    });
})();
