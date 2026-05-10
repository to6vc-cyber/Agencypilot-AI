import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { marked } from 'marked';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import { parseJson, transformClient } from '../utils/json.js';

const router = Router();
router.use(authenticate);

async function getExportSource(req, type, id) {
  if (type === 'strategy') {
    const strategy = await req.prisma.strategy.findFirst({ where: { id, userId: req.user.id }, include: { client: true } });
    if (!strategy) return null;
    return { title: strategy.title, type, data: parseJson(strategy.data, {}) };
  }

  if (type === 'report') {
    const report = await req.prisma.report.findFirst({ where: { id, userId: req.user.id }, include: { client: true } });
    if (!report) return null;
    return {
      title: report.title,
      type,
      data: {
        engagement: parseJson(report.engagementData, {}),
        growth: parseJson(report.growthData, {}),
        content: parseJson(report.contentData, {}),
        insights: parseJson(report.aiInsights, {})
      }
    };
  }

  if (type === 'calendar') {
    const calendar = await req.prisma.contentCalendar.findFirst({ where: { id, client: { userId: req.user.id } }, include: { client: true } });
    if (!calendar) return null;

    const posts = await req.prisma.generatedPost.findMany({
      where: { calendarId: calendar.id, client: { userId: req.user.id } },
      orderBy: { day: 'asc' }
    });

    return {
      title: `${calendar.client.businessName} - ${calendar.month}/${calendar.year} Content Calendar`,
      type,
      data: {
        month: calendar.month,
        year: calendar.year,
        client: calendar.client.businessName,
        status: calendar.status,
        calendar: calendar.data,
        posts
      }
    };
  }

  return null;
}

function cleanTitle(title) {
  return title.replace(/[^a-z0-9]/gi, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
}

// POST /api/exports/markdown
router.post('/markdown', async (req, res) => {
  try {
    const { type, id } = req.body;
    const source = await getExportSource(req, type, id);

    if (!source) {
      return res.status(400).json({ error: 'Invalid export type' });
    }

    const markdown = generateMarkdown(source.title, source.data, source.type);
    res.setHeader('Content-Type', 'text/markdown');
    res.setHeader('Content-Disposition', `attachment; filename="${cleanTitle(source.title)}.md"`);
    res.send(markdown);
  } catch (error) {
    res.status(500).json({ error: 'Export failed' });
  }
});

// POST /api/exports/docx
router.post('/docx', async (req, res) => {
  try {
    const { type, id } = req.body;
    const source = await getExportSource(req, type, id);

    if (!source) {
      return res.status(400).json({ error: 'Invalid export type' });
    }

    const markdown = generateMarkdown(source.title, source.data, source.type);
    const document = new Document({
      sections: [{ properties: {}, children: markdownToDocxParagraphs(markdown) }]
    });
    const buffer = await Packer.toBuffer(document);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="${cleanTitle(source.title)}.docx"`);
    res.send(buffer);
  } catch (error) {
    console.error('DOCX export failed:', error);
    res.status(500).json({ error: 'Export failed' });
  }
});

// POST /api/exports/pdf — returns styled HTML that client can print to PDF
router.post('/pdf', async (req, res) => {
  try {
    const { type, id } = req.body;
    const source = await getExportSource(req, type, id);

    if (!source) {
      return res.status(400).json({ error: 'Invalid export type' });
    }

    const markdown = generateMarkdown(source.title, source.data, source.type);
    const html = generatePDFHTML(source.title, marked.parse(markdown));

    // Return HTML that the client can use window.print() on
    res.setHeader('Content-Type', 'text/html');
    res.setHeader('Content-Disposition', `attachment; filename="${cleanTitle(source.title)}.html"`);
    res.send(html);
  } catch (error) {
    console.error('PDF export failed:', error);
    res.status(500).json({ error: 'Export failed' });
  }
});

// POST /api/exports/html (for PDF generation on client side)
router.post('/html', async (req, res) => {
  try {
    const { type, id } = req.body;
    let data, title;

    if (type === 'strategy') {
      const strategy = await req.prisma.strategy.findFirst({ where: { id, userId: req.user.id }, include: { client: true } });
      if (!strategy) return res.status(404).json({ error: 'Not found' });
      title = strategy.title;
      data = parseJson(strategy.data, {});
    } else if (type === 'report') {
      const report = await req.prisma.report.findFirst({ where: { id, userId: req.user.id }, include: { client: true } });
      if (!report) return res.status(404).json({ error: 'Not found' });
      title = report.title;
      data = {
        engagement: parseJson(report.engagementData, {}),
        growth: parseJson(report.growthData, {}),
        content: parseJson(report.contentData, {}),
        insights: parseJson(report.aiInsights, {})
      };
    } else {
      return res.status(400).json({ error: 'Invalid export type' });
    }

    const md = generateMarkdown(title, data, type);
    const html = generatePDFHTML(title, marked(md));

    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  } catch (error) {
    res.status(500).json({ error: 'Export failed' });
  }
});

function generateMarkdown(title, data, type) {
  let md = `# ${title}\n\n`;
  md += `*Generated by AgencyPilot AI on ${new Date().toLocaleDateString()}*\n\n---\n\n`;

  if (typeof data === 'object' && data !== null) {
    md += renderObjectAsMarkdown(data, 2);
  } else {
    md += String(data);
  }
  return md;
}

function renderObjectAsMarkdown(obj, depth = 2) {
  let md = '';
  const prefix = '#'.repeat(Math.min(depth, 6));
  for (const [key, value] of Object.entries(obj)) {
    const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase()).replace(/_/g, ' ');
    if (Array.isArray(value)) {
      md += `${prefix} ${label}\n\n`;
      value.forEach((item, i) => {
        if (typeof item === 'object') {
          md += `**${i + 1}.** `;
          md += Object.entries(item).map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`).join(' | ');
          md += '\n\n';
        } else {
          md += `- ${item}\n`;
        }
      });
      md += '\n';
    } else if (typeof value === 'object' && value !== null) {
      md += `${prefix} ${label}\n\n`;
      md += renderObjectAsMarkdown(value, depth + 1);
    } else {
      md += `**${label}:** ${value}\n\n`;
    }
  }
  return md;
}

function generatePDFHTML(title, bodyHtml) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${title}</title>
<style>
  body { font-family: 'Inter', sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; color: #1a1a2e; line-height: 1.6; }
  h1 { color: #7c3aed; border-bottom: 3px solid #7c3aed; padding-bottom: 10px; }
  h2 { color: #4c1d95; margin-top: 30px; }
  h3 { color: #6d28d9; }
  table { width: 100%; border-collapse: collapse; margin: 15px 0; }
  th, td { border: 1px solid #e5e7eb; padding: 8px 12px; text-align: left; }
  th { background: #7c3aed; color: white; }
  ul, ol { padding-left: 20px; }
  li { margin: 4px 0; }
  strong { color: #4c1d95; }
  .footer { margin-top: 40px; padding-top: 20px; border-top: 2px solid #e5e7eb; text-align: center; color: #6b7280; font-size: 12px; }
</style></head><body>${bodyHtml}
<div class="footer">Generated by AgencyPilot AI — ${new Date().toLocaleDateString()}</div>
</body></html>`;
}

function markdownToDocxParagraphs(markdown) {
  const paragraphs = [];
  const lines = markdown.split('\n');

  for (const line of lines) {
    if (!line.trim()) {
      paragraphs.push(new Paragraph({ text: '' }));
      continue;
    }

    if (line.startsWith('# ')) {
      paragraphs.push(new Paragraph({ text: line.slice(2), heading: HeadingLevel.HEADING_1 }));
      continue;
    }

    if (line.startsWith('## ')) {
      paragraphs.push(new Paragraph({ text: line.slice(3), heading: HeadingLevel.HEADING_2 }));
      continue;
    }

    if (line.startsWith('### ')) {
      paragraphs.push(new Paragraph({ text: line.slice(4), heading: HeadingLevel.HEADING_3 }));
      continue;
    }

    if (line.startsWith('- ')) {
      paragraphs.push(new Paragraph({ text: line.slice(2), bullet: { level: 0 } }));
      continue;
    }

    if (line.startsWith('**') && line.includes('**:')) {
      const [label, ...rest] = line.split('**:');
      paragraphs.push(new Paragraph({
        children: [
          new TextRun({ text: label.replace(/\*\*/g, ''), bold: true }),
          new TextRun({ text: `:${rest.join('**:').replace(/^\s*/, ' ')}` })
        ]
      }));
      continue;
    }

    paragraphs.push(new Paragraph({ text: line }));
  }

  return paragraphs;
}

export default router;
