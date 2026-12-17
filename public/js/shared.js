
/* inline error catcher */
window.addEventListener("error", function (e) {
    var box = document.getElementById("__errbox");
    if (!box) {
        box = document.createElement("div");
        box.id = "__errbox";
        box.style.cssText = "position:fixed;bottom:0;left:0;right:0;background:#2a0e0e;color:#ff6045;padding:10px 14px;font-size:11px;z-index:99999;max-height:35vh;overflow:auto;border-top:2px solid #ff2020;font-family:monospace;";
        box.innerHTML = '<div style="color:#fff;font-weight:bold;margin-bottom:6px;">Errors</div>';
        document.body.appendChild(box);
    }
    box.innerHTML += '<div>' + e.message + ' — ' + (e.filename || "").split("/").pop() + ':' + e.lineno + '</div>';
});
/* shared.js */

(function () {
  const byId = id => document.getElementById(id);
  window.sharedHelpers = {
    toast(message) {
      if (typeof showNotification === "function") showNotification(message);
      else alert(String(message));
    },
    confirmDialog(message) { return window.confirm(message); },
    formatDate(value) {
      if (!value) return "—";
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString();
    },
    formatCurrency(value) {
      return new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(Number(value) || 0);
    },
    openModal(id) { const el = byId(id); if (el) el.classList.add("show"); },
    closeModal(id) { const el = byId(id); if (el) el.classList.remove("show"); },
    generateId() { return Date.now() + Math.random(); }
  };
})();

function showNotification(message) {
    const container = document.getElementById("notificationContainer");
    container.innerHTML = `<div class="notification">${message}</div>`;
    setTimeout(() => { container.innerHTML = ""; }, 2500);
}

function getInitials(name) {
    if (!name) return "?";
    const parts = name.trim().split(" ");
    if (parts.length > 1) return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    return parts[0][0].toUpperCase();
}

function getContrastColor(hex) {
    const r = parseInt(hex.substring(1, 3), 16);
    const g = parseInt(hex.substring(3, 5), 16);
    const b = parseInt(hex.substring(5, 7), 16);
    const brightness = (r * 299 + g * 587 + b * 114) / 1000;
    return brightness > 155 ? "#000" : "#fff";
}

function getUserColor(id) {
    if (!userColors[id]) userColors[id] = AVATAR_COLORS[Number(id) % AVATAR_COLORS.length];
    return userColors[id];
}

function getDeptColor(id) {
    if (!deptColors[id]) deptColors[id] = AVATAR_COLORS[Number(id) % AVATAR_COLORS.length];
    return deptColors[id];
}

function timeAgo(isoString) {
    const diff = Math.floor((new Date() - new Date(isoString)) / 1000);
    if (diff < 60) return "Just now";
    if (diff < 3600) return Math.floor(diff / 60) + "m ago";
    if (diff < 86400) return Math.floor(diff / 3600) + "h ago";
    if (diff < 172800) return "Yesterday";
    if (diff < 604800) return Math.floor(diff / 86400) + "d ago";
    return new Date(isoString).toLocaleDateString();
}
function formatCurrency(value) {
    return new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(Number(value) || 0);
}

function formatDate(value) {
    if (!value) return "—";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString();
}
