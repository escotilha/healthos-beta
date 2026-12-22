const form = document.querySelector("#invite");
const messages = {
  en: {
    name: "Enter your full name.",
    email: "Enter your email address.",
    invalid: "Enter a valid email address, such as you@example.com.",
    subject: "HealthOS beta request",
    intro: "I'd like an invite to the HealthOS Mac beta.",
    nameLabel: "Full name: ",
    emailLabel: "Email: ",
  },
  "pt-BR": {
    name: "Informe seu nome completo.",
    email: "Informe seu e-mail.",
    invalid: "Informe um e-mail válido, como voce@exemplo.com.",
    subject: "Pedido de convite para o beta do HealthOS",
    intro: "Gostaria de receber um convite para o beta do HealthOS para Mac.",
    nameLabel: "Nome completo: ",
    emailLabel: "E-mail: ",
  },
};
const fields = ["name", "email"].map((key) => form.elements.namedItem(key));
// Browser messages follow the browser's language, so show ours in the page's language.
form.noValidate = true;
for (const field of fields)
  field.addEventListener("input", () => field.setCustomValidity(""));
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = messages[document.documentElement.lang] ?? messages.en;
  const [name, email] = fields.map((field) => field.value.trim());
  for (const field of fields) field.setCustomValidity("");
  if (!name) fields[0].setCustomValidity(text.name);
  if (!email) fields[1].setCustomValidity(text.email);
  else if (!fields[1].checkValidity()) fields[1].setCustomValidity(text.invalid);
  if (!form.reportValidity()) return;
  const body =
    text.intro +
    "\r\n\r\n" +
    text.nameLabel +
    name +
    "\r\n" +
    text.emailLabel +
    email;
  document
    .querySelector("#note")
    .replaceChildren(
      document.querySelector("#drafted").content.cloneNode(true),
    );
  location.href =
    "mailto:p@xurman.com?subject=" +
    encodeURIComponent(text.subject) +
    "&body=" +
    encodeURIComponent(body);
});
