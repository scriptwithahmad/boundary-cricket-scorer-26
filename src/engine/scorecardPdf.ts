import { jsPDF } from 'jspdf';
import { autoTable } from 'jspdf-autotable';
import type { Match } from '../types';
import { SCORECARD_REPORT_THEME, scorecardBlocks } from './scorecardExport';

export function scorecardPdf(match: Match): ArrayBuffer {
  const doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true });
  const theme = SCORECARD_REPORT_THEME;
  const margin = 14;
  const width = doc.internal.pageSize.getWidth() - margin * 2;
  const bottom = doc.internal.pageSize.getHeight() - margin;
  let y = margin;
  for (const block of scorecardBlocks(match)) {
    if (block.kind === 'table') {
      autoTable(doc, {
        startY: y, margin: { left: margin, right: margin, top: margin, bottom: margin },
        head: [block.headers], body: block.rows, theme: 'striped',
        styles: { fontSize: 9, cellPadding: 2, overflow: 'linebreak' },
        headStyles: {
          fillColor: [...theme.pdf.heading],
          textColor: [...theme.pdf.tableHeaderText],
        },
        rowPageBreak: 'avoid',
      });
      y = (doc as jsPDF & { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;
      continue;
    }
    const heading = block.kind === 'heading';
    const size = heading ? block.level === 1 ? 19 : block.level === 2 ? 14 : 11 : 10;
    const lineHeight = size * 0.45;
    doc.setFont('helvetica', heading ? 'bold' : 'normal');
    doc.setFontSize(size);
    if (heading) doc.setTextColor(...theme.pdf.heading);
    else doc.setTextColor(...theme.pdf.text);
    const lines: string[] = doc.splitTextToSize(block.text, width);
    // Keep headings with the start of the following content.
    if (y + lines.length * lineHeight + (heading ? 18 : 0) > bottom) {
      doc.addPage();
      y = margin;
    }
    for (const line of lines) {
      if (y + lineHeight > bottom) { doc.addPage(); y = margin; }
      doc.text(line, margin, y + lineHeight);
      y += lineHeight;
    }
    y += heading ? 4 : 3;
  }
  doc.setProperties({ title: 'Match scorecard', creator: 'Boundary Cricket Scorer' });
  return doc.output('arraybuffer');
}
