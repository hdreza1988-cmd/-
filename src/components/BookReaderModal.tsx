import { useRef, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Download,
  ExternalLink,
  FileCode2,
  Printer,
  X,
} from 'lucide-react';
import {
  BOOK_CHAPTERS,
  BOOK_CSS,
  BOOK_HTML,
  buildStandaloneBookHtml,
} from '../book/bookContent';
import { triggerBlobDownload } from '../game/zipUtils';

interface BookReaderModalProps {
  open: boolean;
  onClose: () => void;
}

export function BookReaderModal({ open, onClose }: BookReaderModalProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [notice, setNotice] = useState<{ kind: 'ok' | 'warn'; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const scrollToChapter = (id: string) => {
    const el = scrollRef.current?.querySelector(`#${id}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleDownloadPdf = async () => {
    setBusy(true);
    try {
      const a = document.createElement('a');
      a.href = '/boundless-gunner-gdevelop5-book.pdf';
      a.download = 'boundless-gunner-gdevelop5-book.pdf';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setNotice({
        kind: 'ok',
        text: 'درخواست دانلود فایل PDF ارسال شد.',
      });
    } catch {
      setNotice({
        kind: 'warn',
        text: 'دانلود مستقیم ممکن نشد؛ از گزینه HTML آفلاین استفاده کنید.',
      });
    } finally {
      setBusy(false);
    }
  };

  const handlePrintBrowser = () => {
    const html = buildStandaloneBookHtml(true);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    triggerBlobDownload(blob, 'boundless-gunner-book-printable.html');
    setNotice({
      kind: 'ok',
      text: 'نسخه قابل چاپ دانلود شد؛ با باز کردن آن پنجره ذخیره PDF باز می‌شود.',
    });
  };

  const handleDownloadHtml = () => {
    const html = buildStandaloneBookHtml(false);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    triggerBlobDownload(blob, 'boundless-gunner-gdevelop5-book.html');
    setNotice({
      kind: 'ok',
      text: 'فایل کامل کتاب HTML ذخیره شد.',
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="کتاب سناریو و آموزش GDevelop 5"
      dir="rtl"
      className="fixed inset-0 z-50 flex flex-col bg-stone-950/95 text-stone-100"
      style={{
        paddingTop: 'env(safe-area-inset-top)',
        paddingBottom: 'env(safe-area-inset-bottom)',
      }}
    >
      <style>{BOOK_CSS}</style>
      <header className="shrink-0 border-b border-stone-800 bg-stone-900/95 px-3 py-2.5 sm:px-5">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-cyan-400" />
            <h2 className="text-sm font-extrabold text-stone-50 sm:text-base">
              کتاب سناریو و آموزش ساخت بازی در GDevelop 5
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن کتابخوان"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800 px-3 text-xs font-bold text-stone-200 hover:bg-stone-700"
          >
            <X className="h-4 w-4" />
            <span>بستن</span>
          </button>
        </div>

        <div className="mx-auto mt-2.5 flex max-w-5xl flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={handleDownloadPdf}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-extrabold text-stone-950 hover:bg-cyan-400 disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            <span>دانلود فایل PDF</span>
          </button>

          <a
            href="/boundless-gunner-gdevelop5-book.pdf"
            download="boundless-gunner-gdevelop5-book.pdf"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-cyan-500/50 bg-cyan-950/60 px-3 py-1.5 text-xs font-bold text-cyan-200 hover:bg-cyan-900/60"
          >
            <ExternalLink className="h-4 w-4" />
            <span>لینک مستقیم PDF</span>
          </a>

          <button
            type="button"
            onClick={handlePrintBrowser}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-950/50 px-3 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-900/50"
          >
            <Printer className="h-4 w-4" />
            <span>نسخه چاپی (A4)</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadHtml}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800/90 px-3 py-1.5 text-xs font-semibold text-stone-200 hover:bg-stone-700"
          >
            <FileCode2 className="h-4 w-4" />
            <span>دانلود کتاب (.html آفلاین)</span>
          </button>
        </div>

        {notice && (
          <div
            className={`mx-auto mt-2 flex max-w-5xl items-center gap-2 rounded-lg border px-3 py-1.5 text-xs ${
              notice.kind === 'ok'
                ? 'border-emerald-500/50 bg-emerald-950/50 text-emerald-200'
                : 'border-amber-500/50 bg-amber-950/50 text-amber-200'
            }`}
          >
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{notice.text}</span>
          </div>
        )}

        <div className="no-scrollbar mx-auto mt-2 flex max-w-5xl items-center gap-1.5 overflow-x-auto pb-1">
          {BOOK_CHAPTERS.map((ch) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => scrollToChapter(ch.id)}
              className={`shrink-0 rounded-md px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                ch.part === 1
                  ? 'border border-amber-500/35 bg-amber-950/35 text-amber-200 hover:bg-amber-900/50'
                  : 'border border-cyan-500/35 bg-cyan-950/35 text-cyan-200 hover:bg-cyan-900/50'
              }`}
            >
              {ch.numberFa}: {ch.title}
            </button>
          ))}
        </div>
      </header>

      <div
        ref={scrollRef}
        className="scroll-touch flex-1 overflow-y-auto px-2 py-4 sm:px-6"
      >
        <div
          className="mx-auto max-w-[210mm] rounded-lg bg-white p-4 shadow-2xl sm:p-10"
          dangerouslySetInnerHTML={{ __html: BOOK_HTML }}
        />
      </div>
    </div>
  );
}
