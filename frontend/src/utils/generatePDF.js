import jsPDF from 'jspdf';

export default function generatePDF(data) {
  const doc = new jsPDF();
  const W = doc.internal.pageSize.getWidth();
  let y = 20;
  const left = 20;
  const maxW = W - 40;

  const addLine = () => { y += 2; doc.setDrawColor(200); doc.line(left, y, W - left, y); y += 6; };
  const checkPage = (need = 30) => { if (y + need > 270) { doc.addPage(); y = 20; } };

  // Header
  doc.setFillColor(88, 80, 236);
  doc.rect(0, 0, W, 45, 'F');
  doc.setTextColor(255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('MindSpace', left, 18);
  doc.setFontSize(14);
  doc.text('Final AI Wellness Conclusion Report', left, 28);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Patient: ${data.name || 'User'}  |  Date: ${data.reportDate || ''}  |  Wellness Score: ${data.wellnessScore || 0}/100`, left, 38);
  y = 55;
  doc.setTextColor(30);

  // Overall Status
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(`Overall Status: ${data.overallStatus || 'N/A'}`, left, y);
  y += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Emotional Growth: ${data.emotionalGrowth || 'N/A'}  |  Risk Level: ${data.riskLevel || 'N/A'}`, left, y);
  y += 10;
  addLine();

  // Conclusion
  checkPage();
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Emotional Journey Summary', left, y); y += 7;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  const lines = doc.splitTextToSize(data.finalConclusion || '', maxW);
  doc.text(lines, left, y); y += lines.length * 5 + 5;
  addLine();

  // Score Changes
  checkPage();
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Improvement Analytics', left, y); y += 7;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`Stress Reduction: ${data.stressReduction || 0}%`, left, y); y += 5;
  doc.text(`Anxiety Reduction: ${data.anxietyReduction || 0}%`, left, y); y += 5;
  doc.text(`Fatigue Reduction: ${data.fatigueReduction || 0}%`, left, y); y += 5;
  doc.text(`Stability Gain: +${data.stabilityGain || 0}%`, left, y); y += 5;
  doc.text(`Total Improvement: ${data.totalImprovement || 0}%`, left, y); y += 8;
  addLine();

  // Strongest Improvements
  checkPage();
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Strongest Improvements', left, y); y += 7;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  (data.strongestImprovements || []).forEach(s => { doc.text(`• ${s}`, left + 3, y); y += 5; });
  y += 5; addLine();

  // Remaining Concerns
  checkPage();
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Remaining Concerns', left, y); y += 7;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  (data.remainingConcerns || []).forEach(c => { doc.text(`⚠ ${c}`, left + 3, y); y += 5; });
  y += 5; addLine();

  // Specialist Recommendations
  checkPage(40);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Specialist Recommendations', left, y); y += 7;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  (data.recommendedSpecialists || []).forEach(sp => {
    checkPage(20);
    doc.setFont('helvetica', 'bold');
    doc.text(`${sp.name} — ${sp.type}`, left + 3, y); y += 5;
    doc.setFont('helvetica', 'normal');
    doc.text(`Specialty: ${sp.specialty}`, left + 6, y); y += 4;
    doc.text(`Reason: ${sp.reason}`, left + 6, y); y += 6;
  });
  y += 3; addLine();

  // Next Steps
  checkPage();
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Recommended Next Steps', left, y); y += 7;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  (data.recommendedNextSteps || []).forEach(n => { checkPage(8); doc.text(`→ ${n}`, left + 3, y); y += 5; });

  // Footer
  const pages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(150);
    doc.text('MindSpace AI — This report is for wellness awareness only. Not a clinical diagnosis.', left, 288);
    doc.text(`Page ${i} of ${pages}`, W - 40, 288);
  }

  doc.save(`MindSpace_Wellness_Report_${data.name || 'User'}.pdf`);
}
