const $ = (id) => document.getElementById(id);
const status = (text) => {
  $("status").textContent = text;
};
const result = (data) => {
  $("result").textContent = JSON.stringify(data, null, 2);
};
async function post(route, body) {
  const response = await fetch(route, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) throw Error(data.error);
  return data;
}
async function action(button, fn) {
  button.disabled = true;
  status("Working…");
  try {
    await fn();
  } catch (error) {
    status(error.message);
  } finally {
    button.disabled = false;
  }
}
for (const [id, sample] of [
  ["lookup", false],
  ["sample", true],
])
  $(id).onclick = () =>
    action($(id), async () => {
      const d = await post("/api/explain", {
        hash: $("hash").value.trim(),
        sample,
      });
      result(d);
      $("review").textContent = d.summary;
      status(
        sample
          ? "Sample receipt. Not an actual transaction."
          : "Public Base receipt. No account or payment changed.",
      );
    });
