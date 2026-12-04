// ================= DATA (saved in the browser with localStorage) =================
let users = JSON.parse(localStorage.getItem("users")) || [
  {
    ssn: "00000000000000",
    name: "Admin",
    email: "admin@uni.edu",
    password: "admin123",
    role: "admin"
  },
  {
    ssn: "29901011234567",
    name: "Sara",
    email: "sara@uni.edu",
    password: "1234",
    role: "student",
    courses: []
  }
];

// seats = seats left, total = original capacity
let courses = JSON.parse(localStorage.getItem("courses")) || [
  {
    id: 1,
    title: "Programming",
    desc: "Basics of programming and problem solving.",
    credits: 3,
    fee: 4500,
    seats: 30,
    total: 30
  },
  {
    id: 2,
    title: "Database Systems",
    desc: "Relational design and SQL.",
    credits: 3,
    fee: 5200,
    seats: 25,
    total: 25
  },
  {
    id: 3,
    title: "Systems Analysis",
    desc: "UML, use cases, activity and sequence diagrams.",
    credits: 3,
    fee: 4800,
    seats: 20,
    total: 20
  },
  {
    id: 4,
    title: "Data Structures",
    desc: "Lists, trees, graphs and algorithms.",
    credits: 4,
    fee: 6000,
    seats: 2,
    total: 2
  },
  {
    id: 5,
    title: "Web Development",
    desc: "HTML, CSS and JavaScript.",
    credits: 3,
    fee: 4300,
    seats: 28,
    total: 28
  }
];

let currentUser = users.find(u => u.email == localStorage.getItem("session")) || null;
const MIN_COURSES = 2;     // minimum courses a student must keep
let editingId = null;      // id of the course being edited by admin
let activePage = "home";

function saveData() {
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("courses", JSON.stringify(courses));
  localStorage.setItem("session", currentUser ? currentUser.email : "");
}

// ================= HELPERS =================
function $(id) {
  return document.getElementById(id);
}

function showMessage(text, type) {
  $("message").textContent = text;
  $("message").className = type || "";
}

// Build the menu depending on the user role
function buildNav() {
  let links = [["home", "Home"]];

  if (!currentUser) {
    links.push(["login", "Login"]);
    links.push(["register", "Register"]);
    links.push(["contact", "Contact"]);
  } else if (currentUser.role == "student") {
    links.push(["courses", "Courses"]);
    links.push(["my", "My courses"]);
    links.push(["contact", "Contact"]);
  } else {
    links.push(["admin", "Manage courses"]);
    links.push(["records", "Student records"]);
  }

  let html = "";

  for (let l of links) {
    let activeClass = l[0] == activePage ? "active" : "";
    html += `<a href="#" class="${activeClass}" onclick="go('${l[0]}')">${l[1]}</a>`;
  }

  if (currentUser) {
    html += `<span class="user">${currentUser.name}</span>`;
    html += `<a href="#" onclick="logout()">Logout</a>`;
  }

  $("nav").innerHTML = html;
}

// Go to a page (with role protection) and draw its content
function go(id) {
  let isAdmin = currentUser && currentUser.role == "admin";
  let isStudent = currentUser && currentUser.role == "student";

  if ((id == "admin" || id == "records") && !isAdmin) {
    id = "login";
  }

  if ((id == "courses" || id == "my") && !isStudent) {
    id = "login";
  }

  activePage = id;

  for (let p of document.querySelectorAll(".page")) {
    p.style.display = "none";
  }

  $(id).style.display = "block";
  showMessage("");
  buildNav();

  if (id == "home") {
    renderHome();
  }

  if (id == "courses") {
    renderCourses();
  }

  if (id == "my") {
    renderMy();
  }

  if (id == "admin") {
    renderAdmin();
  }

  if (id == "records") {
    renderRecords();
  }
}

// ================= HOME =================
function renderHome() {
  let seatsLeft = 0;

  for (let c of courses) {
    seatsLeft += c.seats;
  }

  let students = users.filter(u => u.role == "student").length;

  $("stats").innerHTML = `
    <div><b>${courses.length}</b>Courses</div>
    <div><b>${seatsLeft}</b>Seats available</div>
    <div><b>${students}</b>Students</div>`;

  if (!currentUser) {
    $("homeButtons").innerHTML = `
      <button onclick="go('login')">Login</button>
      <button class="gray" onclick="go('register')">Create account</button>`;
  } else if (currentUser.role == "student") {
    $("homeButtons").innerHTML = `<button onclick="go('courses')">Browse courses</button>`;
  } else {
    $("homeButtons").innerHTML = `<button onclick="go('admin')">Manage courses</button>`;
  }
}

// ================= REGISTER / LOGIN / LOGOUT =================
function registerAccount() {
  let ssn = $("regSsn").value.trim();
  let name = $("regName").value.trim();
  let email = $("regEmail").value.trim();
  let password = $("regPassword").value;

  // 1) valid format?
  if (ssn.length != 14 || isNaN(ssn)) {
    showMessage("Invalid input: SSN must be 14 digits", "error");
    return;
  }

  if (name == "" || email == "" || password == "") {
    showMessage("Please fill all fields", "error");
    return;
  }

  // 2) account already exists?
  for (let u of users) {
    if (u.ssn == ssn || u.email == email) {
      showMessage("Account already exists", "error");
      return;
    }
  }

  // 3) create and save account
  users.push({
    ssn: ssn,
    name: name,
    email: email,
    password: password,
    role: "student",
    courses: []
  });

  saveData();
  go("login");
  showMessage("Account created, please login", "success");
}

function login() {
  let role = $("loginRole").value;
  let email = $("loginEmail").value.trim();
  let password = $("loginPassword").value;

  // verify data
  for (let u of users) {
    if (u.email == email && u.password == password && u.role == role) {
      currentUser = u;
      saveData();

      if (role == "student") {
        go("courses");
      } else {
        go("admin");
      }

      showMessage("Login successful", "success");
      return;
    }
  }

  showMessage("Wrong email, password or account type", "error");
}

function logout() {
  currentUser = null;
  saveData();
  go("home");
}

// Fill the form with a demo account and login
function demoLogin(role) {
  $("loginRole").value = role;

  if (role == "admin") {
    $("loginEmail").value = "admin@uni.edu";
    $("loginPassword").value = "admin123";
  } else {
    $("loginEmail").value = "sara@uni.edu";
    $("loginPassword").value = "1234";
  }

  login();
}

// Show / hide the password
function togglePassword() {
  let p = $("loginPassword");

  if (p.type == "password") {
    p.type = "text";
  } else {
    p.type = "password";
  }
}

// ================= STUDENT: COURSES =================
function renderCourses() {
  let search = $("searchBox").value.toLowerCase();
  let sortBy = $("sortBox").value;

  let list = courses.filter(c => c.title.toLowerCase().includes(search));

  list.sort((a, b) => {
    if (sortBy == "title") {
      return a.title.localeCompare(b.title);
    }
    return a[sortBy] - b[sortBy];
  });

  let html = "";

  for (let c of list) {
    let registered = currentUser.courses.includes(c.id);
    let button = "";

    if (registered) {
      button = `<button disabled>Registered</button>`;
    } else if (c.seats <= 0) {
      button = `<button disabled>Full</button>`;
    } else {
      button = `<button onclick="registerCourse(${c.id})">Register</button>`;
    }

    html += `
      <div class="card">
        <h3>${c.title}</h3>
        <small>${c.credits} credit hours | ${c.fee} EGP</small>
        <div class="bar"><div style="width:${c.seats / c.total * 100}%"></div></div>
        <small>Seats left: ${c.seats} of ${c.total}</small><br>
        <button class="gray" onclick="showDetails(${c.id})">Details</button>
        ${button}
      </div>`;
  }

  if (html == "") {
    html = "<p>No course matches your search.</p>";
  }

  $("coursesList").innerHTML = html;
}

function showDetails(id) {
  let c = courses.find(x => x.id == id);

  $("dlg").innerHTML = `
    <h3>${c.title}</h3>
    <p>${c.desc}</p>
    <p>${c.credits} credit hours | ${c.fee} EGP | ${c.seats} seats left</p>
    <button onclick="$('dlg').close()">Close</button>`;

  $("dlg").showModal();
}

function registerCourse(id) {
  let c = courses.find(x => x.id == id);

  // check seats
  if (c.seats <= 0) {
    showMessage("No available seats. Choose another course", "error");
    return;
  }

  // save enrollment
  currentUser.courses.push(id);
  c.seats--;
  saveData();
  renderCourses();

  // confirmation
  showMessage("Registration confirmed: " + c.title, "success");
}

// ================= STUDENT: MY COURSES =================
function renderMy() {
  if (currentUser.courses.length == 0) {
    $("myList").innerHTML = "<p>No registered courses yet.</p>";
    $("totals").innerHTML = "";
    return;
  }

  let html = "";
  let credits = 0;
  let fees = 0;

  for (let id of currentUser.courses) {
    let c = courses.find(x => x.id == id);
    credits += c.credits;
    fees += c.fee;

    html += `
      <div class="course-row">
        <div>
          <b>${c.title}</b><br>
          <small>${c.credits} hours | ${c.fee} EGP</small>
        </div>
        <button class="red" onclick="dropCourse(${c.id})">Drop</button>
      </div>`;
  }

  $("myList").innerHTML = html;

  $("totals").innerHTML = `
    <div><b>${currentUser.courses.length}</b>Courses</div>
    <div><b>${credits}</b>Credit hours</div>
    <div><b>${fees} EGP</b>Total tuition</div>`;
}

function dropCourse(id) {
  // minimum required courses
  if (currentUser.courses.length <= MIN_COURSES) {
    showMessage("You must keep at least " + MIN_COURSES + " courses", "error");
    return;
  }

  currentUser.courses = currentUser.courses.filter(x => x != id);
  courses.find(c => c.id == id).seats++;
  saveData();
  renderMy();
  showMessage("Course dropped", "success");
}

// ================= CONTACT =================
function sendContact() {
  if ($("cName").value == "" || $("cEmail").value == "" || $("cMsg").value == "") {
    showMessage("Please fill all fields", "error");
    return;
  }

  $("cName").value = "";
  $("cEmail").value = "";
  $("cMsg").value = "";
  showMessage("Thank you! Your message was sent", "success");
}

// ================= ADMIN: MANAGE COURSES =================
function renderAdmin() {
  let html = "";

  for (let c of courses) {
    html += `
      <tr>
        <td>${c.title}</td>
        <td>${c.credits}</td>
        <td>${c.fee}</td>
        <td>${c.seats}/${c.total}</td>
        <td>
          <button onclick="editCourse(${c.id})">Edit</button>
          <button class="red" onclick="deleteCourse(${c.id})">Delete</button>
        </td>
      </tr>`;
  }

  $("adminList").innerHTML = html;
}

// add a new course OR save edits
function saveCourse() {
  let title = $("newTitle").value.trim();
  let desc = $("newDesc").value.trim();
  let credits = Number($("newCredits").value);
  let fee = Number($("newFee").value);
  let seats = Number($("newSeats").value);
  let text = "";

  if (title == "" || credits <= 0 || fee <= 0 || seats <= 0) {
    showMessage("Course information is not valid", "error");
    return;
  }

  if (editingId) {
    let c = courses.find(x => x.id == editingId);
    c.title = title;
    c.desc = desc;
    c.credits = credits;
    c.fee = fee;
    c.seats = seats;
    c.total = seats;
    text = "Course updated";
  } else {
    courses.push({
      id: Date.now(),
      title: title,
      desc: desc,
      credits: credits,
      fee: fee,
      seats: seats,
      total: seats
    });
    text = "Course added";
  }

  editingId = null;

  for (let f of ["newTitle", "newDesc", "newCredits", "newFee", "newSeats"]) {
    $(f).value = "";
  }

  $("saveBtn").textContent = "Add course";
  saveData();
  renderAdmin();
  showMessage(text, "success");
}

// fill the form with the course data
function editCourse(id) {
  let c = courses.find(x => x.id == id);
  editingId = id;
  $("newTitle").value = c.title;
  $("newDesc").value = c.desc;
  $("newCredits").value = c.credits;
  $("newFee").value = c.fee;
  $("newSeats").value = c.seats;
  $("saveBtn").textContent = "Save changes";
}

function deleteCourse(id) {
  // confirm deletion
  if (!confirm("Delete this course?")) {
    return;
  }

  courses = courses.filter(c => c.id != id);

  for (let u of users) {
    if (u.courses) {
      u.courses = u.courses.filter(x => x != id);
    }
  }

  saveData();
  renderAdmin();
  showMessage("Course deleted", "success");
}

// ================= ADMIN: STUDENT RECORDS =================
function renderRecords() {
  let html = "";

  for (let u of users.filter(x => x.role == "student")) {
    let names = u.courses
      .map(id => courses.find(c => c.id == id))
      .filter(c => c)
      .map(c => c.title);

    html += `
      <tr>
        <td>${u.name}</td>
        <td>${u.email}</td>
        <td>${u.ssn}</td>
        <td>${names.join(", ") || "None"}</td>
      </tr>`;
  }

  $("recordsList").innerHTML = html;
}

// ================= START =================
if (currentUser) {
  if (currentUser.role == "student") {
    go("courses");
  } else {
    go("admin");
  }
} else {
  go("home");
}