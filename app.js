const today = new Date();
const todayIso = formatDateInput(today);

const patients = [
  { id: `PS-${today.getFullYear()}-001`, name: "Nadia Putri", gender: "Perempuan", visitDate: todayIso, complaint: "Demam dan sakit kepala", status: "Menunggu", color: "rose" },
  { id: `PS-${today.getFullYear()}-002`, name: "Bima Saputra", gender: "Laki-laki", visitDate: todayIso, complaint: "Kontrol kesehatan rutin", status: "Dalam pemeriksaan", color: "blue" },
  { id: `PS-${today.getFullYear()}-003`, name: "Siti Rahmawati", gender: "Perempuan", visitDate: todayIso, complaint: "Batuk sejak tiga hari", status: "Menunggu", color: "lavender" },
  { id: `PS-${today.getFullYear()}-004`, name: "Rizky Maulana", gender: "Laki-laki", visitDate: todayIso, complaint: "Pemeriksaan tekanan darah", status: "Selesai", color: "mint" },
  { id: `PS-${today.getFullYear()}-005`, name: "Dewi Anggraini", gender: "Perempuan", visitDate: offsetDate(today, -1), complaint: "Konsultasi kesehatan", status: "Selesai", color: "peach" },
  { id: `PS-${today.getFullYear()}-006`, name: "Fajar Hidayat", gender: "Laki-laki", visitDate: offsetDate(today, -2), complaint: "Nyeri punggung", status: "Selesai", color: "sand" },
];

const tableBody = document.querySelector("#patient-table-body");
const searchInput = document.querySelector("#patient-search");
const statusFilter = document.querySelector("#status-filter");
const dialog = document.querySelector("#patient-dialog");
const form = document.querySelector("#patient-form");
const toast = document.querySelector("#toast");
let toastTimeout;

function formatDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function offsetDate(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return formatDateInput(result);
}

function formatVisitDate(dateString) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${dateString}T00:00:00`));
}

function initials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0].toLocaleUpperCase("id-ID"))
    .join("");
}

function statusClass(status) {
  if (status === "Menunggu") return "status-waiting";
  if (status === "Dalam pemeriksaan") return "status-progress";
  return "status-complete";
}

function updateSummary() {
  const todayPatients = patients.filter((patient) => patient.visitDate === todayIso);
  document.querySelector("#total-patients").textContent = String(patients.length).padStart(2, "0");
  document.querySelector("#today-patients").textContent = String(todayPatients.length).padStart(2, "0");
  document.querySelector("#waiting-patients").textContent = String(
    todayPatients.filter((patient) => patient.status === "Menunggu").length,
  ).padStart(2, "0");
  document.querySelector("#completed-patients").textContent = String(
    todayPatients.filter((patient) => patient.status === "Selesai").length,
  ).padStart(2, "0");
  document.querySelector("#nav-patient-count").textContent = String(patients.length).padStart(2, "0");
}

function renderPatients() {
  const query = searchInput.value.trim().toLocaleLowerCase("id-ID");
  const status = statusFilter.value;
  const matchingPatients = patients.filter((patient) => {
    const matchesSearch = `${patient.name} ${patient.id}`.toLocaleLowerCase("id-ID").includes(query);
    const matchesStatus = status === "Semua" || patient.status === status;
    return matchesSearch && matchesStatus;
  });

  tableBody.replaceChildren(
    ...matchingPatients.map((patient) => {
      const row = document.createElement("tr");
      const nameCell = document.createElement("td");
      nameCell.innerHTML = `<div class="patient-name-cell"><span class="patient-avatar ${patient.color}">${escapeHtml(initials(patient.name))}</span><span class="patient-name-copy"><strong>${escapeHtml(patient.name)}</strong><span>${escapeHtml(patient.gender)}</span></span></div>`;

      const idCell = document.createElement("td");
      idCell.className = "patient-id";
      idCell.textContent = patient.id;

      const dateCell = document.createElement("td");
      dateCell.textContent = formatVisitDate(patient.visitDate);

      const complaintCell = document.createElement("td");
      complaintCell.textContent = patient.complaint;

      const statusCell = document.createElement("td");
      const statusPill = document.createElement("span");
      statusPill.className = `status-pill ${statusClass(patient.status)}`;
      statusPill.textContent = patient.status;
      statusCell.append(statusPill);

      const actionCell = document.createElement("td");
      const actionButton = document.createElement("button");
      actionButton.type = "button";
      actionButton.className = "icon-button row-menu";
      actionButton.setAttribute("aria-label", `Lihat ringkasan ${patient.name}`);
      actionButton.textContent = "···";
      actionButton.addEventListener("click", () => showToast(`${patient.name} · ${patient.complaint}`));
      actionCell.append(actionButton);

      row.append(nameCell, idCell, dateCell, complaintCell, statusCell, actionCell);
      return row;
    }),
  );

  document.querySelector("#empty-state").hidden = matchingPatients.length > 0;
  document.querySelector("#results-label").textContent =
    `Menampilkan ${matchingPatients.length} dari ${patients.length} pasien`;
  updateSummary();
}

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function openDialog() {
  form.elements.visitDate.value = todayIso;
  dialog.showModal();
  form.elements.name.focus();
}

document.querySelector("#open-patient-form").addEventListener("click", openDialog);
document.querySelector("#close-patient-form").addEventListener("click", () => dialog.close());
document.querySelector("#cancel-patient-form").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
searchInput.addEventListener("input", renderPatients);
statusFilter.addEventListener("change", renderPatients);
document.querySelector("#clear-filters").addEventListener("click", () => {
  searchInput.value = "";
  statusFilter.value = "Semua";
  renderPatients();
});
document.querySelector("#export-button").addEventListener("click", () => {
  const rows = [
    ["ID Pasien", "Nama", "Jenis Kelamin", "Tanggal Kunjungan", "Keluhan", "Status"],
    ...patients.map((patient) => [
      patient.id,
      patient.name,
      patient.gender,
      patient.visitDate,
      patient.complaint,
      patient.status,
    ]),
  ];
  const csv = rows
    .map((row) => row.map((value) => {
      const text = String(value);
      const safeText = /^[\t\r=+\-@]/.test(text) ? `'${text}` : text;
      return `"${safeText.replaceAll('"', '""')}"`;
    }).join(","))
    .join("\r\n");
  const downloadUrl = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const downloadLink = document.createElement("a");
  downloadLink.href = downloadUrl;
  downloadLink.download = `data-pasien-${todayIso}.csv`;
  downloadLink.click();
  window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
  showToast("Data demo berhasil diekspor ke CSV.");
});
document.querySelector(".notification-button").addEventListener("click", () => {
  showToast("Tidak ada notifikasi baru.");
});
document.querySelector(".profile-menu").addEventListener("click", () => {
  showToast("Anda masuk sebagai Administrator.");
});
document.querySelector("#today-label").textContent = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
}).format(today);
document.querySelector("#current-year").textContent = today.getFullYear();

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const data = new FormData(form);
  const name = String(data.get("name")).trim();
  const visitDate = String(data.get("visitDate"));
  const id = `PS-${today.getFullYear()}-${String(patients.length + 1).padStart(3, "0")}`;
  const colors = ["rose", "blue", "lavender", "mint", "peach", "sand"];

  patients.unshift({
    id,
    name,
    gender: String(data.get("gender")),
    visitDate,
    complaint: String(data.get("complaint")).trim(),
    status: String(data.get("status")),
    color: colors[patients.length % colors.length],
  });

  form.reset();
  dialog.close();
  searchInput.value = "";
  statusFilter.value = "Semua";
  renderPatients();
  showToast(`${name} berhasil ditambahkan.`);
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
});

renderPatients();
