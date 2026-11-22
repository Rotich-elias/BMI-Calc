(function () {
  "use strict";

  // ---------------------------------------------------------------------
  // Configuration - replace these with your own EmailJS credentials.
  // The calculator still works if EmailJS is unavailable or disabled.
  // ---------------------------------------------------------------------
  var EMAILJS_CONFIG = {
    enabled: true,
    publicKey: "904UCyePGrHqkTcP0",
    serviceId: "service_7216f1v",
    templateId: "template_b614aol"
  };

  var UNITS = {
    metric: {
      weight: { label: "Weight (kg)", unit: "kg", min: 1, max: 500, step: 0.1, placeholder: "e.g. 70" },
      height: { label: "Height (cm)", unit: "cm", min: 50, max: 250, step: 0.1, placeholder: "e.g. 175" }
    },
    imperial: {
      weight: { label: "Weight (lb)", unit: "lb", min: 2.2, max: 1100, step: 0.1, placeholder: "e.g. 154" },
      height: { label: "Height (in)", unit: "in", min: 20, max: 100, step: 0.1, placeholder: "e.g. 69" }
    }
  };

  var KG_TO_LB = 2.2046226218;
  var CM_TO_IN = 0.3937007874;

  var form = document.getElementById("bmiForm");
  var submitBtn = document.getElementById("submitBtn");
  var resetBtn = document.getElementById("resetBtn");
  var result = document.getElementById("result");
  var statusEl = document.getElementById("emailStatus");
  var fields = ["name", "email", "weight", "height"];
  var currentUnit = "metric";

  var els = {};
  fields.forEach(function (field) {
    els[field] = document.getElementById(field);
    els[field + "Error"] = document.getElementById(field + "Error");
  });

  if (EMAILJS_CONFIG.enabled && typeof window.emailjs !== "undefined") {
    window.emailjs.init(EMAILJS_CONFIG.publicKey);
  }

  function setError(field, message) {
    var input = els[field];
    var error = els[field + "Error"];
    error.textContent = message;
    input.classList.toggle("invalid", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
  }

  function clearErrors() {
    fields.forEach(function (field) { setError(field, ""); });
  }

  function validate() {
    var values = {
      name: els.name.value.trim(),
      email: els.email.value.trim(),
      weight: Number(els.weight.value),
      height: Number(els.height.value)
    };
    var ok = true;
    var ranges = UNITS[currentUnit];
    var weightRaw = els.weight.value.trim();
    var heightRaw = els.height.value.trim();

    if (values.name.length < 2) {
      setError("name", "Please enter your name.");
      ok = false;
    } else {
      setError("name", "");
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      setError("email", "Enter a valid email address.");
      ok = false;
    } else {
      setError("email", "");
    }

    if (weightRaw === "" || !Number.isFinite(values.weight) ||
        values.weight < ranges.weight.min || values.weight > ranges.weight.max) {
      setError("weight", "Use " + ranges.weight.min + "–" + ranges.weight.max + " " + ranges.weight.unit + ".");
      ok = false;
    } else {
      setError("weight", "");
    }

    if (heightRaw === "" || !Number.isFinite(values.height) ||
        values.height < ranges.height.min || values.height > ranges.height.max) {
      setError("height", "Use " + ranges.height.min + "–" + ranges.height.max + " " + ranges.height.unit + ".");
      ok = false;
    } else {
      setError("height", "");
    }

    if (!ok) {
      var firstInvalid = form.querySelector(".invalid");
      if (firstInvalid) { firstInvalid.focus(); }
      return null;
    }

    return values;
  }

  function calculateBmi(weight, height, unit) {
    if (unit === "imperial") {
      return (703 * weight) / (height * height);
    }
    return weight / Math.pow(height / 100, 2);
  }

  function getCategory(bmi) {
    if (bmi < 18.5) { return "Underweight"; }
    if (bmi < 25) { return "Normal weight"; }
    if (bmi < 30) { return "Overweight"; }
    return "Obese";
  }

  function showResult(values, bmi, category) {
    document.getElementById("resultGreeting").textContent = "Hi " + values.name + ", here's your result";
    document.getElementById("bmiNumber").textContent = bmi.toFixed(1);
    document.getElementById("bmiCategory").textContent = category;

    var position = Math.max(0, Math.min(bmi / 40, 1)) * 100;
    document.getElementById("bmiMarker").style.left = position + "%";

    result.dataset.category = category;
    statusEl.textContent = "";
    statusEl.classList.remove("error");
    result.hidden = false;

    // Restart the entry animation on repeated calculations.
    result.style.animation = "none";
    void result.offsetWidth;
    result.style.animation = "";
  }

  function setLoading(loading) {
    submitBtn.classList.toggle("loading", loading);
    submitBtn.disabled = loading;
  }

  function sendEmail(values, bmi, category) {
    if (!EMAILJS_CONFIG.enabled || typeof window.emailjs === "undefined") {
      statusEl.textContent = "Email delivery is not configured here - your result is still shown above.";
      return;
    }

    setLoading(true);
    statusEl.textContent = "Sending your result to email...";

    window.emailjs.send(EMAILJS_CONFIG.serviceId, EMAILJS_CONFIG.templateId, {
      to_email: values.email,
      to_name: values.name,
      bmi: bmi.toFixed(2),
      category: category
    }).then(function () {
      statusEl.textContent = "Result sent to your email.";
    }).catch(function (error) {
      console.error("EmailJS send failed:", error);
      statusEl.textContent = "Couldn't send the email - your result is still shown above.";
      statusEl.classList.add("error");
    }).then(function () {
      setLoading(false);
    });
  }

  function applyUnitSettings() {
    var ranges = UNITS[currentUnit];
    ["weight", "height"].forEach(function (field) {
      var input = els[field];
      input.min = ranges[field].min;
      input.max = ranges[field].max;
      input.step = ranges[field].step;
      input.placeholder = ranges[field].placeholder;
      document.getElementById(field + "Label").textContent = ranges[field].label;
    });

    document.querySelectorAll(".unit-btn").forEach(function (button) {
      var active = button.dataset.unit === currentUnit;
      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });
  }

  function switchUnit(nextUnit) {
    if (nextUnit === currentUnit) { return; }

    var convertingToImperial = nextUnit === "imperial";
    if (els.weight.value.trim() !== "" && Number.isFinite(Number(els.weight.value))) {
      els.weight.value = (Number(els.weight.value) * (convertingToImperial ? KG_TO_LB : 1 / KG_TO_LB)).toFixed(2);
    }
    if (els.height.value.trim() !== "" && Number.isFinite(Number(els.height.value))) {
      els.height.value = (Number(els.height.value) * (convertingToImperial ? CM_TO_IN : 1 / CM_TO_IN)).toFixed(2);
    }

    currentUnit = nextUnit;
    applyUnitSettings();
    clearErrors();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var values = validate();
    if (!values) { return; }

    var bmi = calculateBmi(values.weight, values.height, currentUnit);
    var category = getCategory(bmi);

    showResult(values, bmi, category);
    sendEmail(values, bmi, category);
  });

  resetBtn.addEventListener("click", function () {
    form.reset();
    clearErrors();
    result.hidden = true;
    statusEl.textContent = "";
    statusEl.classList.remove("error");
    setLoading(false);
    els.name.focus();
  });

  document.querySelectorAll(".unit-btn").forEach(function (button) {
    button.addEventListener("click", function () { switchUnit(button.dataset.unit); });
  });

  applyUnitSettings();
})();
