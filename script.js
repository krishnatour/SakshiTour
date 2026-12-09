// Sakshi Tour Cab — site interactions
(function () {
  "use strict";

  const WHATSAPP_NUMBER = "918560826032";
  document.documentElement.classList.add("js");

  // Header: turn solid after scrolling past the hero
  const header = document.querySelector(".site-header");
  if (header && !header.classList.contains("site-header--solid")) {
    const onScroll = () => header.classList.toggle("is-solid", window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Mobile navigation
  const toggle = document.querySelector(".nav-toggle");
  if (toggle && header) {
    const setOpen = (open) => {
      header.classList.toggle("nav-open", open);
      toggle.setAttribute("aria-expanded", String(open));
    };
    toggle.addEventListener("click", () => setOpen(!header.classList.contains("nav-open")));
    header.querySelectorAll(".nav a").forEach((a) => a.addEventListener("click", () => setOpen(false)));
    document.addEventListener("keydown", (e) => e.key === "Escape" && setOpen(false));
  }

  // Scroll reveal
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-in"));
  }

  // Dates: no bookings in the past
  const today = new Date();
  const iso = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  document.querySelectorAll('input[type="date"]').forEach((d) => (d.min = iso));

  // Prefill the booking form from query params (sent by the quick form / "Book" links)
  const bookingForm = document.querySelector("#booking-form");
  if (bookingForm) {
    const params = new URLSearchParams(window.location.search);
    params.forEach((value, key) => {
      const field = bookingForm.elements[key];
      if (!field || !value) return;
      if (field instanceof RadioNodeList) {
        field.forEach((r) => (r.checked = r.value === value));
      } else {
        field.value = value;
      }
    });
  }

  // Validation + WhatsApp handoff
  const validators = {
    name: (v) => v.trim().length >= 2 || "Please tell us your name.",
    phone: (v) => /^[+\d][\d\s-]{8,}$/.test(v.trim()) || "Enter a valid phone number.",
    email: (v) => !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || "That email doesn't look right.",
    passengers: (v) => (Number(v) >= 1 && Number(v) <= 50) || "How many people are travelling?",
    pick: (v) => v.trim().length >= 2 || "Where should we pick you up?",
    drop: (v) => v.trim().length >= 2 || "Where are you headed?",
    date: (v) => !!v || "Choose a travel date.",
  };

  function validate(form) {
    let firstBad = null;
    Object.keys(validators).forEach((name) => {
      const input = form.elements[name];
      if (!input || input instanceof RadioNodeList) return;
      const result = validators[name](input.value);
      const wrap = input.closest(".field");
      const err = wrap && wrap.querySelector(".field__error");
      const ok = result === true;
      if (wrap) wrap.classList.toggle("is-invalid", !ok);
      if (err) err.textContent = ok ? "" : result;
      input.setAttribute("aria-invalid", String(!ok));
      if (!ok && !firstBad) firstBad = input;
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  if (bookingForm) {
    bookingForm.addEventListener("input", (e) => {
      const wrap = e.target.closest(".field.is-invalid");
      if (wrap && validators[e.target.name] && validators[e.target.name](e.target.value) === true) {
        wrap.classList.remove("is-invalid");
        e.target.setAttribute("aria-invalid", "false");
      }
    });

    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!validate(bookingForm)) return;
      const data = new FormData(bookingForm);
      const lines = [
        "Hello Sakshi Tour Cab, I'd like to book a ride.",
        "",
        "Name: " + data.get("name"),
        "Phone: " + data.get("phone"),
        data.get("email") ? "Email: " + data.get("email") : null,
        "Passengers: " + data.get("passengers"),
        "Trip: " + (data.get("trip") || "One way"),
        "Pick up: " + data.get("pick"),
        "Drop off: " + data.get("drop"),
        "Date: " + data.get("date") + (data.get("time") ? " at " + data.get("time") : ""),
        "Car: " + (data.get("car") || "Any"),
        data.get("notes") ? "Notes: " + data.get("notes") : null,
      ].filter((l) => l !== null);
      const url = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(lines.join("\n"));
      window.open(url, "_blank", "noopener");
    });
  }

  const year = document.querySelector("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();