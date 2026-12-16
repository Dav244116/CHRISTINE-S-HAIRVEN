
const menuToggle = document.getElementById("menuToggle");
const navigation = document.getElementById("navigation");

menuToggle.addEventListener("click", () => {
  navigation.classList.toggle("open");
});

navigation.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
  });
});

// Hairstyle filters
document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(item => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    const category = button.dataset.filter;

    document.querySelectorAll(".style-card").forEach(card => {
      card.style.display =
        category === "all" || card.dataset.category === category
          ? ""
          : "none";
    });
  });
});

// Select hairstyle for booking
document.querySelectorAll(".choose").forEach(button => {
  button.addEventListener("click", () => {
    document.getElementById("style").value = button.dataset.style;
    document.getElementById("booking").scrollIntoView({
      behavior: "smooth"
    });
  });
});

// Prevent selecting a past appointment date
const dateField = document.getElementById("date");
const today = new Date();
dateField.min = new Date(
  today.getTime() - today.getTimezoneOffset() * 60000
).toISOString().slice(0, 10);

// Booking form sends a prepared WhatsApp request
document.getElementById("bookingForm").addEventListener("submit", event => {
  event.preventDefault();

  const form = new FormData(event.target);

  const message = `
Hello Christine's Hairven!

I would like to request an appointment.

Name: ${form.get("name")}
Phone: ${form.get("phone")}
Hairstyle: ${form.get("style")}
Preferred date: ${form.get("date")}
Preferred time: ${form.get("time")}
Extra details: ${form.get("notes") || "None"}

Please confirm availability and price. Thank you.
`;

  const whatsappURL =
    "https://wa.me/2349065980491?text=" +
    encodeURIComponent(message);

  window.open(whatsappURL, "_blank", "noopener");
});

document.getElementById("year").textContent =
  new Date().getFullYear();
