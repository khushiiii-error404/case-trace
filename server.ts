import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import http from 'node:http';
import path from 'node:path';
import { extractText } from 'unpdf';
import { analyzeCaseWithGemini, askIndianLawAssistant } from './src/server/aiAnalyzer.ts';
import type {
  AssistantMessage,
  DocType,
  DocumentPage,
  LegalCase,
  UserProfile,
} from './src/types/case.ts';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '25mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

const VALID_DOC_TYPES: ReadonlySet<DocType> = new Set([
  'witness_statement',
  'investigation_report',
  'evidence_record',
  'correspondence',
  'legal_filing',
]);

function cleanExtractedText(raw: string): string {
  return raw
    .replace(/\r\n/g, '\n')
    .replace(/\u0000/g, '')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function splitPlainTextIntoPages(text: string, charsPerPage = 2800): DocumentPage[] {
  const cleaned = cleanExtractedText(text);
  if (!cleaned) return [{ pageNumber: 1, text: '' }];
  if (cleaned.length <= charsPerPage) {
    return [{ pageNumber: 1, text: cleaned }];
  }
  const paragraphs = cleaned.split(/\n\n+/);
  const pages: DocumentPage[] = [];
  let current = '';
  let pageNumber = 1;

  for (const para of paragraphs) {
    if (current && current.length + para.length + 2 > charsPerPage) {
      pages.push({ pageNumber, text: current.trim() });
      pageNumber += 1;
      current = para;
    } else {
      current = current ? `${current}\n\n${para}` : para;
    }
  }
  if (current.trim()) {
    pages.push({ pageNumber, text: current.trim() });
  }
  return pages.length > 0 ? pages : [{ pageNumber: 1, text: cleaned }];
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/extract-pdf', upload.single('file'), async (req, res) => {
  try {
    const rawTitle = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const rawDocType = req.body?.docType as DocType;
    const docType: DocType = VALID_DOC_TYPES.has(rawDocType) ? rawDocType : 'legal_filing';

    let pages: DocumentPage[] = [];
    let fileName = 'pasted-document.txt';
    let title = rawTitle;

    if (req.file) {
      fileName = path.basename(req.file.originalname || 'uploaded-document');
      if (!title) {
        title = fileName.replace(/\.[^/.]+$/, '');
      }
      const ext = path.extname(fileName).toLowerCase();
      if (ext === '.pdf' || req.file.mimetype === 'application/pdf') {
        const result = await extractText(new Uint8Array(req.file.buffer), { mergePages: false });
        const extractedPages = Array.isArray(result.text)
          ? result.text
          : [String(result.text ?? '')];
        pages = extractedPages
          .map((pageText, index) => ({
            pageNumber: index + 1,
            text: cleanExtractedText(pageText),
          }))
          .filter((p) => p.text.length > 0);
        if (pages.length === 0) {
          res.status(422).json({
            error:
              'No selectable text was found in this PDF. Please upload a text-based PDF or paste the text directly.',
          });
          return;
        }
      } else if (
        ext === '.txt' ||
        ext === '.md' ||
        ext === '.csv' ||
        req.file.mimetype.startsWith('text/')
      ) {
        const rawText = req.file.buffer.toString('utf-8');
        pages = splitPlainTextIntoPages(rawText);
      } else {
        res.status(400).json({
          error:
            'Unsupported file format. Upload a .pdf, .txt, or .md file, or paste document text.',
        });
        return;
      }
    } else if (typeof req.body?.content === 'string' && req.body.content.trim()) {
      pages = splitPlainTextIntoPages(req.body.content);
      if (!title) {
        title = 'Uploaded Legal Document';
      }
      fileName = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.txt`;
    } else {
      res.status(400).json({ error: 'Provide a file upload or pasted document text.' });
      return;
    }

    const boundedPages = pages.slice(0, 200);
    const fullText = boundedPages.map((p) => p.text).join('\n\n').slice(0, 350000);

    res.json({
      document: {
        title: title.slice(0, 180),
        docType,
        fileName: fileName.slice(0, 200),
        pageCount: boundedPages.length,
        pages: boundedPages,
        fullText,
      },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to parse document.';
    res.status(500).json({ error: message });
  }
});

function formatGeminiRouteError(err: unknown, fallback: string): { statusCode: number; message: string } {
  const rawMessage = err instanceof Error ? err.message : fallback;
  const lower = rawMessage.toLowerCase();

  if (lower.includes('reported as leaked') || (lower.includes('permission_denied') && lower.includes('api key'))) {
    return {
      statusCode: 400,
      message:
        'Your Gemini API key was rejected by Google (403 PERMISSION_DENIED — reported as leaked). Please create a new API key and update GEMINI_API_KEY in the Settings > Secrets panel, then retry.',
    };
  }

  if (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('not configured')
  ) {
    return {
      statusCode: 400,
      message:
        'Your GEMINI_API_KEY is missing or invalid. Please check your key in the Settings > Secrets panel.',
    };
  }

  if (lower.includes('permission_denied') || lower.includes('403')) {
    return {
      statusCode: 400,
      message:
        'Gemini API permission denied (403). Please verify or replace your GEMINI_API_KEY in the Settings > Secrets panel.',
    };
  }

  if (lower.includes('resource_exhausted') || lower.includes('429')) {
    return {
      statusCode: 429,
      message:
        'Gemini API quota exceeded (429). Please retry shortly or select a billing-enabled key in Settings > Secrets.',
    };
  }

  return { statusCode: 502, message: rawMessage };
}

app.post('/api/analyze', async (req, res) => {
  try {
    const legalCase = req.body?.legalCase as LegalCase | undefined;
    if (!legalCase || !Array.isArray(legalCase.documents) || legalCase.documents.length === 0) {
      res.status(400).json({ error: 'Upload at least one case document before running analysis.' });
      return;
    }

    const result = await analyzeCaseWithGemini(legalCase);
    res.json(result);
  } catch (err: unknown) {
    const { statusCode, message } = formatGeminiRouteError(err, 'AI analysis failed.');
    res.status(statusCode).json({ error: message });
  }
});

app.post('/api/assistant', async (req, res) => {
  try {
    const legalCase = req.body?.legalCase as LegalCase | undefined;
    const profile = req.body?.profile as UserProfile | undefined;
    const rawQuestion = typeof req.body?.question === 'string' ? req.body.question.trim() : '';
    const history = Array.isArray(req.body?.history)
      ? (req.body.history as AssistantMessage[])
      : [];

    if (!legalCase || !rawQuestion) {
      res.status(400).json({ error: 'Case context and legal question are required.' });
      return;
    }

    const safeProfile: UserProfile = profile ?? {
      fullName: 'Counsel',
      email: '',
      role: 'Advocate',
      barOrRollNumber: '',
      organization: '',
      primaryCourt: 'Supreme Court of India',
      statutePreference: 'Both (Cross-Referenced)',
      bio: '',
      updatedAt: new Date().toISOString(),
    };

    const reply = await askIndianLawAssistant({
      legalCase,
      profile: safeProfile,
      question: rawQuestion.slice(0, 2000),
      history,
    });

    res.json(reply);
  } catch (err: unknown) {
    const { statusCode, message } = formatGeminiRouteError(
      err,
      'Indian Law assistant request failed.',
    );
    res.status(statusCode).json({ error: message });
  }
});

app.all('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.use(
  (
    err: unknown,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    if (req.path.startsWith('/api/')) {
      const errObj = err as { status?: number; statusCode?: number; message?: string; code?: string };
      const status =
        errObj?.code === 'LIMIT_FILE_SIZE'
          ? 413
          : errObj?.status || errObj?.statusCode || 400;
      const message =
        errObj?.code === 'LIMIT_FILE_SIZE'
          ? 'Uploaded file exceeds the 10 MB limit.'
          : errObj?.message || 'Invalid API request.';
      res.status(status).json({ error: message });
      return;
    }
    next(err);
  },
);

async function startServer() {
  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`CaseTrace server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
