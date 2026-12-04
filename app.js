const STORAGE_KEYS = {
  STUDENTS: "dorm_students_v1",
  ROOMS: "dorm_rooms_v1",
  ALLOCATIONS: "dorm_allocations_v1",
};

const DEFAULT_DATA = {
  students: [
    { id: 1, name: "Tolibov Yaxyojon", faculty: "Intellektual tizimlar va kompyuter texnologiyalari", course: 3, phone: "+998901112233" },
    { id: 2, name: "Xalimov Azizjon", faculty: "Intellektual tizimlar va kompyuter texnologiyalari", course: 3, phone: "+998912223344" },
    { id: 3, name: "Karimova Madina", faculty: "Filologiya", course: 2, phone: "+998933334455" },
    { id: 4, name: "Rahimov Jasurbek", faculty: "Matematika", course: 1, phone: "+998944445566" },
  ],
  rooms: [
    { id: 101, number: "101-xona", floor: 1, capacity: 4, price: 250000 },
    { id: 102, number: "102-xona", floor: 1, capacity: 2, price: 320000 },
    { id: 201, number: "201-xona", floor: 2, capacity: 4, price: 250000 },
    { id: 301, number: "301-xona", floor: 3, capacity: 3, price: 280000 },
  ],
  allocations: [
    { id: 1, studentId: 1, roomId: 101, date: "2026-09-05", paymentStatus: "To‘langan" },
    { id: 2, studentId: 2, roomId: 101, date: "2026-09-05", paymentStatus: "To‘langan" },
    { id: 3, studentId: 3, roomId: 102, date: "2026-09-07", paymentStatus: "Qarzdor" },
  ],
};

let students = [];
let rooms = [];
let allocations = [];

function loadData() {
  const savedStudents = localStorage.getItem(STORAGE_KEYS.STUDENTS);
  const savedRooms = localStorage.getItem(STORAGE_KEYS.ROOMS);
  const savedAllocations = localStorage.getItem(STORAGE_KEYS.ALLOCATIONS);

  if (!savedStudents || !savedRooms || !savedAllocations) {
    students = structuredClone(DEFAULT_DATA.students);
    rooms = structuredClone(DEFAULT_DATA.rooms);
    allocations = structuredClone(DEFAULT_DATA.allocations);
    saveData();
  } else {
    students = JSON.parse(savedStudents);
    rooms = JSON.parse(savedRooms);
    allocations = JSON.parse(savedAllocations);
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEYS.STUDENTS, JSON.stringify(students));
  localStorage.setItem(STORAGE_KEYS.ROOMS, JSON.stringify(rooms));
  localStorage.setItem(STORAGE_KEYS.ALLOCATIONS, JSON.stringify(allocations));
}

function resetDemoData() {
  students = structuredClone(DEFAULT_DATA.students);
  rooms = structuredClone(DEFAULT_DATA.rooms);
  allocations = structuredClone(DEFAULT_DATA.allocations);
  saveData();
  refreshAll();
  showAlert("Boshlang‘ich namuna ma’lumotlar tiklandi.", "info");
}

function showAlert(message, type = "success") {
  const alertBox = document.getElementById("alertBox");
  alertBox.innerHTML = `
    <div class="alert alert-${type} alert-dismissible fade show shadow-sm" role="alert">
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>
  `;
}

// --- TALABALAR CRUD ---
document.getElementById("studentForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("studentId").value;
  const name = document.getElementById("studentName").value.trim();
  const faculty = document.getElementById("studentFaculty").value.trim();
  const course = Number(document.getElementById("studentCourse").value);
  const phone = document.getElementById("studentPhone").value.trim();

  if (!name || !faculty || !phone) {
    showAlert("Barcha majburiy maydonlarni to‘ldiring!", "danger");
    return;
  }

  if (id) {
    const idx = students.findIndex((s) => s.id === Number(id));
    if (idx !== -1) {
      students[idx] = { ...students[idx], name, faculty, course, phone };
      showAlert("Talaba ma’lumotlari yangilandi.");
    }
  } else {
    const newId = students.length ? Math.max(...students.map((s) => s.id)) + 1 : 1;
    students.push({ id: newId, name, faculty, course, phone });
    showAlert("Yangi talaba ro‘yxatga qo‘shildi.");
  }

  resetStudentForm();
  saveData();
  refreshAll();
});

function editStudent(id) {
  const s = students.find((item) => item.id === id);
  if (!s) return;
  document.getElementById("studentId").value = s.id;
  document.getElementById("studentName").value = s.name;
  document.getElementById("studentFaculty").value = s.faculty;
  document.getElementById("studentCourse").value = s.course;
  document.getElementById("studentPhone").value = s.phone;
  document.getElementById("studentFormTitle").innerHTML = `<i class="bi bi-pencil-square me-2 text-warning"></i>Talabani tahrirlash`;
  document.getElementById("studentSubmitBtn").textContent = "Yangilash";
  document.getElementById("studentCancelBtn").classList.remove("d-none");
}

function deleteStudent(id) {
  if (!confirm("Talabani o‘chirishni tasdiqlaysizmi?")) return;
  students = students.filter((s) => s.id !== id);
  allocations = allocations.filter((a) => a.studentId !== id);
  saveData();
  refreshAll();
  showAlert("Talaba o‘chirildi.", "warning");
}

function resetStudentForm() {
  document.getElementById("studentForm").reset();
  document.getElementById("studentId").value = "";
  document.getElementById("studentFormTitle").innerHTML = `<i class="bi bi-person-plus me-2 text-primary"></i>Yangi talaba qo‘shish`;
  document.getElementById("studentSubmitBtn").textContent = "Saqlash";
  document.getElementById("studentCancelBtn").classList.add("d-none");
}

function renderStudents() {
  const query = document.getElementById("studentSearch").value.trim().toLowerCase();
  const tbody = document.getElementById("studentsTableBody");
  const filtered = students.filter(
    (s) => s.name.toLowerCase().includes(query) || s.faculty.toLowerCase().includes(query)
  );

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-3">Talabalar topilmadi</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map((s, index) => {
      const alloc = allocations.find((a) => a.studentId === s.id);
      const room = alloc ? rooms.find((r) => r.id === alloc.roomId) : null;
      const badge = room
        ? `<span class="badge bg-success-subtle text-success border border-success-subtle">${room.number}</span>`
        : `<span class="badge bg-secondary-subtle text-secondary">Joylashtirilmagan</span>`;

      return `
        <tr>
          <td>${index + 1}</td>
          <td class="fw-semibold">${s.name}</td>
          <td>${s.faculty} <span class="text-muted small">(${s.course}-kurs)</span></td>
          <td>${s.phone}</td>
          <td>${badge}</td>
          <td class="text-end">
            <button class="btn btn-sm btn-outline-primary me-1" onclick="editStudent(${s.id})" title="Tahrirlash"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-sm btn-outline-danger" onclick="deleteStudent(${s.id})" title="O‘chirish"><i class="bi bi-trash"></i></button>
          </td>
        </tr>
      `;
    })
    .join("");
}

// --- XONALAR CRUD ---
document.getElementById("roomForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("roomId").value;
  const number = document.getElementById("roomNumber").value.trim();
  const floor = Number(document.getElementById("roomFloor").value);
  const capacity = Number(document.getElementById("roomCapacity").value);
  const price = Number(document.getElementById("roomPrice").value);

  if (!number || capacity < 1) {
    showAlert("Xona ma’lumotlarini to‘g‘ri kiriting!", "danger");
    return;
  }

  if (id) {
    const occupied = allocations.filter((a) => a.roomId === Number(id)).length;
    if (capacity < occupied) {
      showAlert(`Bu xonada hozir ${occupied} ta talaba bor. Sig‘imni undan kam qilib bo‘lmaydi!`, "danger");
      return;
    }
    const idx = rooms.findIndex((r) => r.id === Number(id));
    if (idx !== -1) {
      rooms[idx] = { ...rooms[idx], number, floor, capacity, price };
      showAlert("Xona ma’lumotlari yangilandi.");
    }
  } else {
    const newId = rooms.length ? Math.max(...rooms.map((r) => r.id)) + 1 : 101;
    rooms.push({ id: newId, number, floor, capacity, price });
    showAlert("Yangi xona qo‘shildi.");
  }

  resetRoomForm();
  saveData();
  refreshAll();
});

function editRoom(id) {
  const r = rooms.find((item) => item.id === id);
  if (!r) return;
  document.getElementById("roomId").value = r.id;
  document.getElementById("roomNumber").value = r.number;
  document.getElementById("roomFloor").value = r.floor;
  document.getElementById("roomCapacity").value = r.capacity;
  document.getElementById("roomPrice").value = r.price;
  document.getElementById("roomFormTitle").innerHTML = `<i class="bi bi-pencil-square me-2 text-warning"></i>Xonani tahrirlash`;
  document.getElementById("roomSubmitBtn").textContent = "Yangilash";
  document.getElementById("roomCancelBtn").classList.remove("d-none");
}

function deleteRoom(id) {
  const hasStudents = allocations.some((a) => a.roomId === id);
  if (hasStudents) {
    showAlert("Avval bu xonadagi talabalarni boshqa xonaga o‘tkazing yoki chiqaring!", "danger");
    return;
  }
  if (!confirm("Xonani o‘chirishni tasdiqlaysizmi?")) return;
  rooms = rooms.filter((r) => r.id !== id);
  saveData();
  refreshAll();
  showAlert("Xona o‘chirildi.", "warning");
}

function resetRoomForm() {
  document.getElementById("roomForm").reset();
  document.getElementById("roomId").value = "";
  document.getElementById("roomFormTitle").innerHTML = `<i class="bi bi-plus-square me-2 text-primary"></i>Yangi xona qo‘shish`;
  document.getElementById("roomSubmitBtn").textContent = "Saqlash";
  document.getElementById("roomCancelBtn").classList.add("d-none");
}

function renderRooms() {
  const query = document.getElementById("roomSearch").value.trim().toLowerCase();
  const filter = document.getElementById("roomFilter").value;
  const tbody = document.getElementById("roomsTableBody");
  const analyzed = VacancyService.calculateRoomVacancies(rooms, allocations);

  const filtered = analyzed.filter((r) => {
    const matchText = r.number.toLowerCase().includes(query);
    if (filter === "free") return matchText && r.freeSeats > 0;
    if (filter === "full") return matchText && r.freeSeats === 0;
    return matchText;
  });

  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-3">Xonalar topilmadi</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered
    .map(
      (r) => `
      <tr>
        <td class="fw-semibold">${r.number}</td>
        <td>${r.floor}-qavat</td>
        <td>${r.capacity} o‘rin</td>
        <td>
          <span class="badge bg-primary-subtle text-primary">Band: ${r.occupied}</span>
          <span class="badge ${r.freeSeats > 0 ? "bg-success-subtle text-success" : "bg-danger-subtle text-danger"}">
            Bo‘sh: ${r.freeSeats}
          </span>
        </td>
        <td>${r.price.toLocaleString("uz-UZ")} so‘m</td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-primary me-1" onclick="editRoom(${r.id})"><i class="bi bi-pencil"></i></button>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteRoom(${r.id})"><i class="bi bi-trash"></i></button>
        </td>
      </tr>
    `
    )
    .join("");
}

// --- JOYLASHTIRISH & TO'LOVLAR CRUD ---
document.getElementById("allocationForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const studentId = Number(document.getElementById("allocStudentId").value);
  const roomId = Number(document.getElementById("allocRoomId").value);
  const date = document.getElementById("allocDate").value;
  const paymentStatus = document.getElementById("allocPaymentStatus").value;

  if (!studentId || !roomId || !date) {
    showAlert("Talaba, xona va sanani tanlang!", "danger");
    return;
  }

  if (allocations.some((a) => a.studentId === studentId)) {
    showAlert("Bu talaba allaqachon xonaga joylashtirilgan!", "danger");
    return;
  }

  const roomInfo = VacancyService.calculateRoomVacancies(rooms, allocations).find((r) => r.id === roomId);
  if (!roomInfo || roomInfo.freeSeats <= 0) {
    showAlert("Tanlangan xonada bo‘sh joy qolmagan!", "danger");
    return;
  }

  const newId = allocations.length ? Math.max(...allocations.map((a) => a.id)) + 1 : 1;
  allocations.push({ id: newId, studentId, roomId, date, paymentStatus });
  saveData();
  refreshAll();
  showAlert("Talaba muvaffaqiyatli joylashtirildi!");
});

function togglePaymentStatus(id) {
  const item = allocations.find((a) => a.id === id);
  if (!item) return;
  item.paymentStatus = item.paymentStatus === "To‘langan" ? "Qarzdor" : "To‘langan";
  saveData();
  refreshAll();
  showAlert("To‘lov holati o‘zgartirildi.", "info");
}

function deleteAllocation(id) {
  if (!confirm("Talabani xonadan chiqarishni tasdiqlaysizmi?")) return;
  allocations = allocations.filter((a) => a.id !== id);
  saveData();
  refreshAll();
  showAlert("Talaba xonadan chiqarildi.", "warning");
}

function renderAllocations() {
  const query = document.getElementById("allocSearch").value.trim().toLowerCase();
  const tbody = document.getElementById("allocationsTableBody");

  const rows = allocations
    .map((a) => {
      const student = students.find((s) => s.id === a.studentId);
      const room = rooms.find((r) => r.id === a.roomId);
      return { ...a, student, room };
    })
    .filter(
      (item) =>
        item.student &&
        item.room &&
        (item.student.name.toLowerCase().includes(query) || item.room.number.toLowerCase().includes(query))
    );

  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="text-center text-muted py-3">Joylashtirish ma’lumotlari yo‘q</td></tr>`;
    return;
  }

  tbody.innerHTML = rows
    .map(
      (item) => `
      <tr>
        <td class="fw-semibold">${item.student.name}</td>
        <td><span class="badge bg-primary-subtle text-primary">${item.room.number}</span></td>
        <td>${item.date}</td>
        <td>${item.room.price.toLocaleString("uz-UZ")} so‘m</td>
        <td>
          <span class="badge ${item.paymentStatus === "To‘langan" ? "bg-success" : "bg-danger"}">
            ${item.paymentStatus}
          </span>
        </td>
        <td class="text-end">
          <button class="btn btn-sm btn-outline-secondary me-1" onclick="togglePaymentStatus(${item.id})" title="To‘lov holatini almashtirish">
            <i class="bi bi-cash-coin"></i>
          </button>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteAllocation(${item.id})" title="Xonadan chiqarish">
            <i class="bi bi-box-arrow-right"></i>
          </button>
        </td>
      </tr>
    `
    )
    .join("");
}

// --- BO'SH JOYLARNI AVTOMATIK ANIQLASH & DASHBOARD ---
function runAutoVacancyCheck() {
  const analyzed = VacancyService.calculateRoomVacancies(rooms, allocations);
  const reportBody = document.getElementById("vacancyReportBody");

  reportBody.innerHTML = analyzed
    .map(
      (r) => `
      <tr>
        <td class="fw-bold">${r.number}</td>
        <td>${r.floor}-qavat</td>
        <td>${r.capacity}</td>
        <td>${r.occupied}</td>
        <td class="fw-bold ${r.freeSeats > 0 ? "text-success" : "text-danger"}">${r.freeSeats}</td>
        <td style="min-width: 150px;">
          <div class="progress" style="height: 18px;">
            <div class="progress-bar ${r.occupancyRate === 100 ? "bg-danger" : "bg-success"}" style="width: ${r.occupancyRate}%">
              ${r.occupancyRate}%
            </div>
          </div>
        </td>
        <td>
          ${
            r.freeSeats > 0
              ? `<span class="badge bg-success-subtle text-success">Bo‘sh joy mavjud</span>`
              : `<span class="badge bg-danger-subtle text-danger">To‘lgan</span>`
          }
        </td>
      </tr>
    `
    )
    .join("");
}

function autoAssignStudentToBestRoom() {
  const studentId = Number(document.getElementById("autoAssignStudent").value);
  const preferredFloor = document.getElementById("autoAssignFloor").value;

  if (!studentId) {
    showAlert("Avto-joylashtirish uchun bo‘sh turgan talabani tanlang!", "warning");
    return;
  }

  const bestRoom = VacancyService.findBestRoom(rooms, allocations, preferredFloor);
  if (!bestRoom) {
    showAlert("Afsuski, hozirda bo‘sh o‘rinli xona topilmadi!", "danger");
    return;
  }

  const today = new Date().toISOString().split("T")[0];
  const newId = allocations.length ? Math.max(...allocations.map((a) => a.id)) + 1 : 1;
  allocations.push({
    id: newId,
    studentId,
    roomId: bestRoom.id,
    date: today,
    paymentStatus: "Qarzdor",
  });

  saveData();
  refreshAll();
  showAlert(`Talaba avtomatik ravishda <strong>${bestRoom.number}</strong> (${bestRoom.floor}-qavat) ga joylashtirildi!`);
}

function renderDashboardAndSelects() {
  const analyzed = VacancyService.calculateRoomVacancies(rooms, allocations);
  const totalCapacity = analyzed.reduce((sum, r) => sum + r.capacity, 0);
  const totalFree = analyzed.reduce((sum, r) => sum + r.freeSeats, 0);
  const paidCount = allocations.filter((a) => a.paymentStatus === "To‘langan").length;
  const unpaidCount = allocations.filter((a) => a.paymentStatus === "Qarzdor").length;

  document.getElementById("statStudents").textContent = students.length;
  document.getElementById("statRooms").textContent = rooms.length;
  document.getElementById("statCapacity").textContent = totalCapacity;
  document.getElementById("statFreeSeats").textContent = totalFree;
  document.getElementById("statPaid").textContent = paidCount;
  document.getElementById("statUnpaid").textContent = unpaidCount;

  // Dashboard xonalar kartochkalari
  const grid = document.getElementById("dashboardRoomsGrid");
  grid.innerHTML = `<div class="row g-3">${analyzed
    .map(
      (r) => `
      <div class="col-md-6">
        <div class="room-box">
          <div class="d-flex justify-content-between align-items-center mb-2">
            <span class="fw-bold">${r.number} (${r.floor}-qavat)</span>
            <span class="badge ${r.freeSeats > 0 ? "bg-success" : "bg-danger"}">
              ${r.freeSeats > 0 ? `${r.freeSeats} ta bo‘sh` : "To‘la"}
            </span>
          </div>
          <div class="progress mb-2" style="height: 8px;">
            <div class="progress-bar ${r.freeSeats > 0 ? "bg-primary" : "bg-danger"}" style="width: ${r.occupancyRate}%"></div>
          </div>
          <div class="small text-muted d-flex justify-content-between">
            <span>Band: ${r.occupied}/${r.capacity}</span>
            <span>${r.price.toLocaleString("uz-UZ")} so‘m/oy</span>
          </div>
        </div>
      </div>
    `
    )
    .join("")}</div>`;

  // Tezkor bo'sh joy tavsiyasi
  const freeRooms = analyzed.filter((r) => r.freeSeats > 0);
  const quickList = document.getElementById("quickVacancyList");
  quickList.innerHTML = freeRooms.length
    ? `<ul class="list-group list-group-flush">${freeRooms
        .map(
          (r) => `
          <li class="list-group-item px-0 d-flex justify-content-between align-items-center">
            <div>
              <div class="fw-semibold">${r.number}</div>
              <small class="text-muted">${r.floor}-qavat &bull; ${r.price.toLocaleString("uz-UZ")} so‘m</small>
            </div>
            <span class="badge bg-success-subtle text-success rounded-pill px-3 py-2">${r.freeSeats} ta bo‘sh o‘rin</span>
          </li>
        `
        )
        .join("")}</ul>`
    : `<div class="alert alert-warning mb-0">Hozircha bo‘sh o‘rinlar mavjud emas.</div>`;

  // Select ro'yxatlarni yangilash
  const unassignedStudents = students.filter((s) => !allocations.some((a) => a.studentId === s.id));
  const studentOptions = unassignedStudents.length
    ? unassignedStudents.map((s) => `<option value="${s.id}">${s.name} (${s.course}-kurs)</option>`).join("")
    : `<option value="">Barcha talabalar joylashtirilgan</option>`;

  document.getElementById("allocStudentId").innerHTML = studentOptions;
  document.getElementById("autoAssignStudent").innerHTML = studentOptions;

  const roomOptions = freeRooms.length
    ? freeRooms.map((r) => `<option value="${r.id}">${r.number} (${r.freeSeats} ta bo‘sh joy)</option>`).join("")
    : `<option value="">Bo‘sh xona yo‘q</option>`;
  document.getElementById("allocRoomId").innerHTML = roomOptions;
}

function refreshAll() {
  renderStudents();
  renderRooms();
  renderAllocations();
  runAutoVacancyCheck();
  renderDashboardAndSelects();
}

// Boshlash
document.getElementById("allocDate").value = new Date().toISOString().split("T")[0];
loadData();
refreshAll();
