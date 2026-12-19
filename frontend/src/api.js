async function call(path, opts = {}) {
  let res;
  try {
    res = await fetch(`/api${path}`, { headers: { "Content-Type": "application/json" }, ...opts });
  } catch {
    throw new Error("Cannot reach the server. Start the backend with: python app.py");
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Request failed.");
  return data;
}
export const analyze = (text) => call("/analyze", { method: "POST", body: JSON.stringify({ text }) });
export const getSamples = () => call("/samples");
export const getHistory = (q = "", label = "") => call(`/history?q=${encodeURIComponent(q)}&label=${encodeURIComponent(label)}`);
export const clearHistory = () => call("/history", { method: "DELETE" });
export const deleteItem = (id) => call(`/history/${id}`, { method: "DELETE" });
export const getHealth = () => call("/health");
