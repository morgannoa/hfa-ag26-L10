const button = document.getElementById("ask");
const answer = document.getElementById("answer");
const message = document.getElementById("message");
const details = document.getElementById("details");
const raw = document.getElementById("raw");

// textContent (never innerHTML): the answer is shown as text and cannot run as code.
function show(text, info = "", body = null, failed = false) {
  answer.classList.toggle("failed", failed);
  message.textContent = text;
  details.textContent = info;
  raw.hidden = body === null;
  raw.textContent = body === null ? "" : JSON.stringify(body, null, 2);
}

button.addEventListener("click", async () => {
  button.disabled = true;
  show("הבקשה נשלחה...");
  const start = performance.now();
  try {
    const res = await fetch(window.API_URL, { signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    const ms = Math.round(performance.now() - start);
    const time = new Date(data.time).toLocaleTimeString("he-IL");
    show(data.message, `השעה בשרת: ${time}. התשובה חזרה תוך ${ms} אלפיות שנייה.`, data);
  } catch (err) {
    console.error(err);
    show("השרת לא ענה.", "כדאי לבדוק את החיבור לאינטרנט ולנסות שוב.", null, true);
  } finally {
    button.disabled = false;
  }
});
