import { jsPDF } from 'jspdf';
import type { JobApplicationKit } from '../types/career';

function safeFilename(name: string, suffix: string): string {
  const clean = (name || 'CareerForge')
    .replace(/[^a-zA-Z0-9\s-_]/g, '')
    .trim()
    .replace(/\s+/g, '_');
  return `${clean || 'Candidate'}_${suffix}`;
}

export function downloadResumePdf(kit: JobApplicationKit, jobTitle: string): void {
  const { optimizedResume } = kit;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const contentWidth = pageWidth - margin * 2;
  let y = 52;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 48) {
      doc.addPage();
      y = 48;
    }
  };

  const writeWrapped = (text: string, fontSize: number, lineHeight: number, color: [number, number, number], fontStyle: 'normal' | 'bold' = 'normal') => {
    doc.setFont('helvetica', fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, contentWidth) as string[];
    for (const line of lines) {
      ensureSpace(lineHeight);
      doc.text(line, margin, y);
      y += lineHeight;
    }
  };

  const addSectionHeader = (title: string) => {
    ensureSpace(28);
    y += 10;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(37, 99, 235);
    doc.text(title.toUpperCase(), margin, y);
    y += 5;
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.75);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
  };

  // Name & Contact Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(15, 23, 42);
  doc.text(optimizedResume.candidateName || 'Candidate Name', margin, y);
  y += 18;

  writeWrapped(optimizedResume.headline || jobTitle, 11, 15, [37, 99, 235], 'bold');
  writeWrapped(optimizedResume.contactLine, 9.5, 13, [71, 85, 105], 'normal');
  y += 6;

  // Professional Summary
  addSectionHeader('Professional Summary');
  writeWrapped(optimizedResume.professionalSummary, 10, 14.5, [30, 41, 59], 'normal');

  // Core Competencies
  if (optimizedResume.coreCompetencies?.length) {
    addSectionHeader('Core Competencies & ATS Keywords');
    writeWrapped(optimizedResume.coreCompetencies.join('  •  '), 9.5, 14, [30, 41, 59], 'normal');
  }

  // Professional Experience
  if (optimizedResume.experiences?.length) {
    addSectionHeader('Professional Experience');
    for (const exp of optimizedResume.experiences) {
      ensureSpace(40);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.setTextColor(15, 23, 42);
      doc.text(`${exp.role} — ${exp.company}`, margin, y);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(100, 116, 139);
      const rightMeta = `${exp.period}${exp.location ? ` | ${exp.location}` : ''}`;
      const metaWidth = doc.getTextWidth(rightMeta);
      if (margin + doc.getTextWidth(`${exp.role} — ${exp.company}`) + 16 < pageWidth - margin - metaWidth) {
        doc.text(rightMeta, pageWidth - margin - metaWidth, y);
        y += 15;
      } else {
        y += 13;
        doc.text(rightMeta, margin, y);
        y += 14;
      }

      for (const bullet of exp.bullets) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.5);
        doc.setTextColor(30, 41, 59);
        const wrapped = doc.splitTextToSize(bullet, contentWidth - 14) as string[];
        ensureSpace(wrapped.length * 13.5 + 3);
        doc.text('•', margin + 2, y);
        wrapped.forEach((line, idx) => {
          doc.text(line, margin + 14, y);
          if (idx < wrapped.length - 1) y += 13.5;
        });
        y += 15;
      }
      y += 4;
    }
  }

  // Education
  if (optimizedResume.education?.length) {
    addSectionHeader('Education & Credentials');
    for (const edu of optimizedResume.education) {
      ensureSpace(22);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(15, 23, 42);
      doc.text(edu.degree, margin, y);
      y += 13;
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(71, 85, 105);
      doc.text(`${edu.institution}${edu.year ? ` (${edu.year})` : ''}`, margin, y);
      y += 16;
    }
  }

  doc.save(`${safeFilename(optimizedResume.candidateName, 'ATS_Resume')}.pdf`);
}

export function downloadCoverLetterPdf(kit: JobApplicationKit, jobTitle: string): void {
  const { optimizedResume, coverLetter } = kit;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 54;
  const contentWidth = pageWidth - margin * 2;
  let y = 58;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 52) {
      doc.addPage();
      y = 54;
    }
  };

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(15, 23, 42);
  doc.text(optimizedResume.candidateName || 'Candidate Name', margin, y);
  y += 16;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(71, 85, 105);
  doc.text(optimizedResume.contactLine, margin, y);
  y += 14;

  doc.setDrawColor(37, 99, 235);
  doc.setLineWidth(1.2);
  doc.line(margin, y, pageWidth - margin, y);
  y += 28;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  const subjectLines = doc.splitTextToSize(coverLetter.subjectLine || `Application: ${jobTitle}`, contentWidth) as string[];
  for (const l of subjectLines) {
    doc.text(l, margin, y);
    y += 15;
  }
  y += 12;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(30, 41, 59);
  doc.text(coverLetter.salutation || 'Dear Hiring Manager,', margin, y);
  y += 20;

  for (const para of coverLetter.paragraphs) {
    const lines = doc.splitTextToSize(para, contentWidth) as string[];
    ensureSpace(lines.length * 15 + 12);
    for (const line of lines) {
      doc.text(line, margin, y);
      y += 15.5;
    }
    y += 10;
  }

  ensureSpace(40);
  y += 8;
  doc.text(coverLetter.signOff || 'Sincerely,', margin, y);
  y += 18;
  doc.setFont('helvetica', 'bold');
  doc.text(optimizedResume.candidateName || 'Candidate Name', margin, y);

  doc.save(`${safeFilename(optimizedResume.candidateName, 'Cover_Letter')}.pdf`);
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function downloadEditableWordDoc(kit: JobApplicationKit, jobTitle: string): void {
  const {
    optimizedResume,
    coverLetter,
    linkedinMakeover,
    interviewQuestions,
    careerActionPlan,
    directOutreach,
  } = kit;

  const html = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40">
<head>
<meta charset="utf-8" />
<title>${escapeHtml(optimizedResume.candidateName)} - Application Kit</title>
<style>
  body { font-family: Calibri, Arial, sans-serif; color: #0F172A; line-height: 1.45; font-size: 11pt; }
  h1 { font-size: 20pt; color: #0F172A; margin-bottom: 2pt; }
  h2 { font-size: 12pt; color: #2563EB; text-transform: uppercase; border-bottom: 1pt solid #CBD5E1; padding-bottom: 3pt; margin-top: 16pt; margin-bottom: 8pt; }
  h3 { font-size: 11pt; color: #0F172A; margin-top: 10pt; margin-bottom: 2pt; }
  p { margin-top: 0; margin-bottom: 8pt; }
  ul { margin-top: 4pt; margin-bottom: 8pt; padding-left: 18pt; }
  li { margin-bottom: 4pt; }
  .meta { color: #475569; font-size: 10pt; margin-bottom: 10pt; }
  .page-break { page-break-before: always; }
</style>
</head>
<body>
  <h1>${escapeHtml(optimizedResume.candidateName)}</h1>
  <p><strong>${escapeHtml(optimizedResume.headline || jobTitle)}</strong></p>
  <p class="meta">${escapeHtml(optimizedResume.contactLine)}</p>

  <h2>Professional Summary</h2>
  <p>${escapeHtml(optimizedResume.professionalSummary)}</p>

  <h2>Core Competencies &amp; ATS Keywords</h2>
  <p>${optimizedResume.coreCompetencies.map(escapeHtml).join(' &bull; ')}</p>

  <h2>Professional Experience</h2>
  ${optimizedResume.experiences
    .map(
      (exp) => `
      <h3>${escapeHtml(exp.role)} &mdash; ${escapeHtml(exp.company)}</h3>
      <p class="meta">${escapeHtml(exp.period)} ${exp.location ? `| ${escapeHtml(exp.location)}` : ''}</p>
      <ul>
        ${exp.bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
      </ul>`
    )
    .join('')}

  <h2>Education &amp; Credentials</h2>
  ${optimizedResume.education
    .map(
      (edu) =>
        `<p><strong>${escapeHtml(edu.degree)}</strong><br/><span class="meta">${escapeHtml(edu.institution)} (${escapeHtml(edu.year)})</span></p>`
    )
    .join('')}

  <div class="page-break"></div>
  <h1>Tailored Cover Letter</h1>
  <p><strong>${escapeHtml(coverLetter.subjectLine)}</strong></p>
  <p>${escapeHtml(coverLetter.salutation)}</p>
  ${coverLetter.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
  <p>${escapeHtml(coverLetter.signOff)}<br/><strong>${escapeHtml(optimizedResume.candidateName)}</strong></p>

  <div class="page-break"></div>
  <h1>LinkedIn Profile Makeover</h1>
  <h2>Optimized Headline</h2>
  <p><strong>${escapeHtml(linkedinMakeover.headline)}</strong></p>
  <h2>About Section</h2>
  <p>${escapeHtml(linkedinMakeover.aboutSection).replace(/\n/g, '<br/>')}</p>
  <h2>Top Recruiter Skills to Pin</h2>
  <p>${linkedinMakeover.topSkills.map(escapeHtml).join(' &bull; ')}</p>

  ${
    directOutreach
      ? `
  <div class="page-break"></div>
  <h1>Hiring Manager Direct Outreach</h1>
  <h2>280-Char LinkedIn Connection Note</h2>
  <p>${escapeHtml(directOutreach.linkedinConnectionNote)}</p>
  <h2>Direct Cold Email</h2>
  <p><strong>Subject: ${escapeHtml(directOutreach.coldEmailSubject)}</strong></p>
  <p>${escapeHtml(directOutreach.coldEmailBody).replace(/\n/g, '<br/>')}</p>
  <h2>7-Day Follow-Up Message</h2>
  <p><strong>Subject: ${escapeHtml(directOutreach.followUpSubject)}</strong></p>
  <p>${escapeHtml(directOutreach.followUpBody).replace(/\n/g, '<br/>')}</p>
  `
      : ''
  }

  <div class="page-break"></div>
  <h1>10 Custom Interview Questions &amp; STAR Answers</h1>
  ${interviewQuestions
    .map(
      (q) => `
      <h3>Q${q.id}. [${escapeHtml(q.category)}] ${escapeHtml(q.question)}</h3>
      <p class="meta"><em>Why interviewers ask this: ${escapeHtml(q.whyAsked)}</em></p>
      <p><strong>Word-for-Word STAR Answer:</strong> ${escapeHtml(q.starAnswer.fullScript)}</p>`
    )
    .join('')}

  <div class="page-break"></div>
  <h1>Salary Negotiation Script &amp; 30-60-90 Day Plan</h1>
  <h2>Salary Negotiation Script</h2>
  <p>${escapeHtml(careerActionPlan.salaryScript).replace(/\n/g, '<br/>')}</p>
  <h2>First 30 Days</h2>
  <ul>${careerActionPlan.day30.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul>
  <h2>Days 31-60</h2>
  <ul>${careerActionPlan.day60.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul>
  <h2>Days 61-90</h2>
  <ul>${careerActionPlan.day90.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}</ul>
</body>
</html>`;

  const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${safeFilename(optimizedResume.candidateName, 'Complete_Job_Kit')}.doc`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
