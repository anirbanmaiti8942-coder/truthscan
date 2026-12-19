import { jsPDF } from "jspdf";
export function downloadReport(result, text) {
  const doc = new jsPDF();
  const lines = doc.splitTextToSize(text, 180);
  let y = 20;
  doc.setFontSize(16); doc.text("TRUTHSCAN report", 15, y); y += 10;
  doc.setFontSize(10);
  for (const l of lines) { if (y > 280) { doc.addPage(); y = 20; } doc.text(l, 15, y); y += 6; }
  doc.save(`truthscan-report-${result.id ?? "analysis"}.pdf`);
}
