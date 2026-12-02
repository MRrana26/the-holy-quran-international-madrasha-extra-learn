loadLocalData();
renderHeader("home", { hideNav: true });

const isEdit = new URLSearchParams(location.search).has("edit");

// প্রোফাইল আছে এবং এডিট মোডে নেই → সরাসরি ড্যাশবোর্ড
if (state.profile && !isEdit) {
  location.replace("dashboard.html");
}

const form = document.getElementById("profileForm");
const nameInput = document.getElementById("studentName");
const ageInput = document.getElementById("studentAge");
const classInput = document.getElementById("studentClass");

if (state.profile && isEdit) {
  nameInput.value = state.profile.name;
  ageInput.value = state.profile.age;
  classInput.value = state.profile.className;
}

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = nameInput.value.trim();
  const age = Number(ageInput.value);
  const className = classInput.value.trim();
  if (!name || !age || !className) return;

  const studentId =
    state.profile?.studentId || `stu_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  state.profile = { studentId, name, age, className };
  saveLocalData();
  location.href = "dashboard.html";
});