# BMI Calculator and send email

A web-based BMI calculator that collects user details, calculates Body Mass Index,
shows the health category on a scale, and can email the result using EmailJS.

## Features
- Calculate BMI in metric (kg / cm) or imperial (lb / in) units
- Instantly switch units - existing weight and height values are converted
- Validated inputs with inline error messages and accessible labels
- Colour-coded result with a marker showing where the BMI sits on the scale
- Optional EmailJS delivery with in-page status (no blocking alerts)
- Works even if the EmailJS CDN is unavailable - calculation still succeeds

## Files
- `index.html`  -> Main webpage with the BMI calculator form
- `script.js`   -> Validation, BMI calculation, unit conversion and email sending
- `styles.css`  -> Responsive styling for the webpage
- `hello.py`    -> Basic Flask backend (not integrated yet)
- `compose.yaml` / `Jenkinsfile` -> Deployment configuration

## Setup EmailJS
1. Sign up at https://www.emailjs.com/
2. Create a service, template, and get your public key
3. In `script.js`, update the `EMAILJS_CONFIG` object at the top:
   - `publicKey`  -> your EmailJS public key
   - `serviceId`  -> your service ID
   - `templateId` -> your template ID
   - `enabled`    -> set to `false` to hide email features entirely
4. In your EmailJS template, use variables: {{to_name}}, {{bmi}}, {{category}}
   (the recipient is passed as {{to_email}}).

## BMI categories
- Underweight:   BMI < 18.5
- Normal weight: 18.5 <= BMI < 25
- Overweight:    25 <= BMI < 30
- Obese:         BMI >= 30

## How to Run
Open `index.html` in a web browser, or serve the folder with any static server,
for example: `python3 -m http.server 8000`
