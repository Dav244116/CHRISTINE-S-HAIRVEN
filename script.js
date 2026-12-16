
const WHATSAPP_NUMBER = "2349065980491";
const $ = (id) => document.getElementById(id);

$("year").textContent = new Date().getFullYear();

const menuToggle = $("menuToggle");
const navigation = $("navigation");

menuToggle.addEventListener("click", () => {
  navigation.classList.toggle("open");
});

navigation.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => navigation.classList.remove("open"));
});

// Hairstyle filters
document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
    button.classList.add("active");

    const filter = button.dataset.filter;

    document.querySelectorAll(".style-card").forEach(card => {
      card.style.display =
        filter === "all" || card.dataset.category === filter ? "" : "none";
    });
  });
});

// Select hairstyle and go to booking
document.querySelectorAll(".choose-style").forEach(button => {
  button.addEventListener("click", () => {
    $("bookingStyle").value = button.dataset.style;
    $("booking").scrollIntoView({ behavior: "smooth" });
  });
});

// Date validation
const dateInput = $("bookingDate");
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000)
  .toISOString().split("T")[0];
dateInput.min = localToday;

// Booking request
$("bookingForm").addEventListener("submit", event => {
  event.preventDefault();

  const booking = {
    name: $("bookingName").value.trim(),
    phone: $("bookingPhone").value.trim(),
    style: $("bookingStyle").value,
    date: $("bookingDate").value,
    time: $("bookingTime").value,
    details: $("bookingDetails").value.trim(),
    createdAt: new Date().toISOString()
  };

  const bookings = JSON.parse(localStorage.getItem("christineBookings") || "[]");
  bookings.push(booking);
  localStorage.setItem("christineBookings", JSON.stringify(bookings));

  const message =
    `Hello Christine's Hairven! I would like to request an appointment.\n\n` +
    `Name: ${booking.name}\n` +
    `Phone: ${booking.phone}\n` +
    `Hairstyle: ${booking.style}\n` +
    `Date: ${booking.date}\n` +
    `Time: ${booking.time}\n` +
    `Details: ${booking.details || "None"}\n\n` +
    `Please confirm availability and price.`;

  renderDashboard();
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank");
});

// Authentication modal
let authMode = "login";

function openAuth(mode = "login") {
  authMode = mode;
  updateAuthModal();
  $("authModal").classList.add("show");
  $("authModal").setAttribute("aria-hidden", "false");
  $("authMessage").textContent = "";
}

function closeAuth() {
  $("authModal").classList.remove("show");
  $("authModal").setAttribute("aria-hidden", "true");
}

function updateAuthModal() {
  const registering = authMode === "register";
  $("authTitle").textContent = registering ? "Create Your Account" : "Welcome Back";
  $("authDescription").textContent = registering
    ? "Join Christine's Hairven."
    : "Sign in to your customer account.";
  $("nameField").classList.toggle("hidden", !registering);
  $("authName").required = registering;
  $("authSubmit").textContent = registering ? "Create Account" : "Sign In";
  $("authSwitch").innerHTML = registering
    ? 'Already have an account? <button type="button" id="switchAuth">Sign In</button>'
    : 'Don\'t have an account? <button type="button" id="switchAuth">Register</button>';

  $("switchAuth").addEventListener("click", () => {
    openAuth(registering ? "login" : "register");
  });
}

$("openAuth").addEventListener("click", () => openAuth("login"));
$("openRegister").addEventListener("click", () => openAuth("register"));
$("dashboardLogin").addEventListener("click", () => openAuth("login"));
$("closeAuth").addEventListener("click", closeAuth);

$("authModal").addEventListener("click", event => {
  if (event.target === $("authModal")) closeAuth();
});

// Demo-only local browser accounts.
// Replace with secure backend authentication before public launch.
$("authForm").addEventListener("submit", event => {
  event.preventDefault();

  const email = $("authEmail").value.trim().toLowerCase();
  const password = $("authPassword").value;
  const users = JSON.parse(localStorage.getItem("christineUsers") || "{}");

  if (authMode === "register") {
    const name = $("authName").value.trim();

    if (password.length < 8) {
      $("authMessage").textContent = "Password must be at least 8 characters.";
      return;
    }

    if (users[email]) {
      $("authMessage").textContent = "An account with this email already exists.";
      return;
    }

    users[email] = { name, email, password };
    localStorage.setItem("christineUsers", JSON.stringify(users));
    localStorage.setItem("christineSession", email);

    $("authMessage").textContent = "Account created successfully.";
  } else {
    if (!users[email] || users[email].password !== password) {
      $("authMessage").textContent = "Incorrect email or password.";
      return;
    }

    localStorage.setItem("christineSession", email);
  }

  closeAuth();
  $("authForm").reset();
  renderDashboard();
});

// Dashboard
function renderDashboard() {
  const session = localStorage.getItem("christineSession");
  const users = JSON.parse(localStorage.getItem("christineUsers") || "{}");
  const bookings = JSON.parse(localStorage.getItem("christineBookings") || "[]");

  if (!session || !users[session]) {
    $("welcomeText").textContent = "Sign in to view your account and booking requests.";
    $("accountActions").innerHTML =
      '<button class="primary-btn" id="dashboardSignIn">Sign In</button>';
    $("dashboardSignIn").addEventListener("click", () => openAuth("login"));
    $("bookingHistory").innerHTML = "";
    return;
  }

  const user = users[session];
  $("welcomeText").textContent = `Welcome, ${user.name}!`;
  $("accountActions").innerHTML =
    '<button class="secondary-btn" id="signOut">Sign Out</button>';

  $("signOut").addEventListener("click", () => {
    localStorage.removeItem("christineSession");
    renderDashboard();
  });

  const ownBookings = bookings.filter(
    booking => booking.phone && booking.phone === user.phone
  );

  $("bookingHistory").innerHTML = ownBookings.length
    ? "<h3>Your Booking Requests</h3>" + ownBookings.map(booking => `
      <div class="history-item">
        <strong>${escapeHTML(booking.style)}</strong><br>
        ${escapeHTML(booking.date)} at ${escapeHTML(booking.time)}
      </div>
    `).join("")
    : "<p>Your booking history will appear here when bookings are associated with your account.</p>";
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

renderDashboard();
