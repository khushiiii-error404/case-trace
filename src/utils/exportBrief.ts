import type { LegalCase } from '../types/case.ts';

export function buildMarkdownBrief(legalCase: LegalCase): string {
  const lines: string[] = [];
  lines.push(`# ${legalCase.title}`);
  if (legalCase.caseNumber || legalCase.jurisdiction) {
    lines.push(
      `Case Reference: ${[legalCase.caseNumber, legalCase.jurisdiction].filter(Boolean).join(' · ')}`,
    );
  }
  lines.push('');
  lines.push(`## Case Overview`);
  lines.push(legalCase.summary?.overview || legalCase.description || 'No overview generated yet.');
  lines.push('');

  if (legalCase.summary?.undisputedFacts?.length) {
    lines.push(`## Undisputed Facts`);
    for (const fact of legalCase.summary.undisputedFacts) {
      lines.push(`- ${fact}`);
    }
    lines.push('');
  }

  if (legalCase.summary?.disputedIssues?.length) {
    lines.push(`## Disputed Issues`);
    for (const issue of legalCase.summary.disputedIssues) {
      lines.push(`- ${issue}`);
    }
    lines.push('');
  }

  if (legalCase.claims.length) {
    lines.push(`## Claims & Evidentiary Status`);
    for (const claim of legalCase.claims) {
      lines.push(`### ${claim.code}: ${claim.title} [${claim.status.toUpperCase()}]`);
      lines.push(`- Asserted by: ${claim.assertedBy}`);
      lines.push(`- Source: ${claim.sourceDocTitle} (Page ${claim.sourcePage})`);
      lines.push(`- Description: ${claim.description}`);
      lines.push(`- Reasoning: ${claim.reasoning}`);
      if (claim.reviewerNote) {
        lines.push(`- Reviewer Note: ${claim.reviewerNote}`);
      }
      lines.push('');
    }
  }

  if (legalCase.contradictions.length) {
    lines.push(`## Detected Contradictions`);
    for (const con of legalCase.contradictions) {
      lines.push(`### ${con.title} (Severity: ${con.severity.toUpperCase()})`);
      lines.push(con.description);
      lines.push(
        `- Statement A (${con.statementA.docTitle}, p.${con.statementA.page}): "${con.statementA.excerpt}"`,
      );
      lines.push(
        `- Statement B (${con.statementB.docTitle}, p.${con.statementB.page}): "${con.statementB.excerpt}"`,
      );
      lines.push(`- Analysis: ${con.analysis}`);
      lines.push('');
    }
  }

  if (legalCase.timeline.length) {
    lines.push(`## Chronological Timeline`);
    for (const event of legalCase.timeline) {
      lines.push(
        `- **${event.displayDate}** — ${event.title}: ${event.description} (${event.sourceDocTitle}, p.${event.sourcePage})`,
      );
    }
    lines.push('');
  }

  if (legalCase.summary?.reviewRecommendations?.length) {
    lines.push(`## Recommendations for Further Review`);
    for (const rec of legalCase.summary.reviewRecommendations) {
      lines.push(`- ${rec}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

export function downloadTextFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
