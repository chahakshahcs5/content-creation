import type { AspectSpec, ExportFormat, StudioPayload } from '@/types/studio';

const remoteUriCache = new Map<string, string>();

export async function urlToDataUri(url: string): Promise<string> {
  if (!url || url.startsWith('data:')) return url;
  const cached = remoteUriCache.get(url);
  if (cached) return cached;

  try {
    const res = await fetch(url, { mode: 'cors' });
    if (!res.ok) return url;
    const blob = await res.blob();
    const dataUri = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result || url));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
    remoteUriCache.set(url, dataUri);
    return dataUri;
  } catch {
    return url;
  }
}

export async function inlineSvgImages(svgText: string): Promise<string> {
  const hrefRegex = /href="(https?:\/\/[^"]+|blob:[^"]+)"/g;
  const matches = Array.from(svgText.matchAll(hrefRegex));
  if (!matches.length) return svgText;

  let out = svgText;
  const uniqueUrls = Array.from(new Set(matches.map((m) => m[1])));
  await Promise.all(
    uniqueUrls.map(async (u) => {
      const dataUri = await urlToDataUri(u);
      if (dataUri !== u) {
        out = out.split(`href="${u}"`).join(`href="${dataUri}"`);
      }
    })
  );
  return out;
}

export async function svgToRasterBlob(
  svgText: string,
  width: number,
  height: number,
  mime: 'image/png' | 'image/jpeg' = 'image/png'
): Promise<{ blob: Blob; dataUrl: string }> {
  const cleanSvg = await inlineSvgImages(svgText);
  const svgBlob = new Blob([cleanSvg], { type: 'image/svg+xml;charset=utf-8' });
  const svgUrl = URL.createObjectURL(svgBlob);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = (err) => reject(err);
      el.src = svgUrl;
    });

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    const dataUrl = canvas.toDataURL(mime, 0.93);
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed generating image blob'))),
        mime,
        0.93
      );
    });
    return { blob, dataUrl };
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
}

export function buildHtmlViewer(svgs: string[], title: string): string {
  const cards = svgs
    .map(
      (svg, idx) =>
        `<section class="card"><div class="badge">Slide ${idx + 1} / ${svgs.length}</div>${svg}</section>`
    )
    .join('\n');
  const safeTitle = title.replace(/[<>&"]/g, '');
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${safeTitle}</title>
  <style>
    body { margin:0; padding:32px 16px; background:#0f172a; font-family:system-ui,-apple-system,sans-serif; color:#f8fafc; }
    .wrap { max-width:960px; margin:0 auto; display:grid; gap:28px; }
    .card { background:#1e293b; padding:16px; border-radius:16px; border:1px solid rgba(255,255,255,0.1); }
    .badge { font-size:12px; font-weight:700; opacity:0.7; margin-bottom:10px; text-transform:uppercase; letter-spacing:1px; }
    svg { width:100%; height:auto; display:block; border-radius:10px; }
  </style>
</head>
<body>
  <div class="wrap">${cards}</div>
</body>
</html>`;
}

export async function generateExportBlob(options: {
  svgs: string[];
  payload: StudioPayload;
  aspect: AspectSpec;
  format: ExportFormat;
  fileBaseName: string;
}): Promise<{ blob: Blob; fileName: string; mimeType: string }> {
  const { svgs, payload, aspect, format, fileBaseName } = options;
  const safeName = fileBaseName.replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || 'content_studio';

  if (format === 'json') {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    return { blob, fileName: `${safeName}.json`, mimeType: 'application/json' };
  }

  if (format === 'html') {
    const inlined = await Promise.all(svgs.map(inlineSvgImages));
    const html = buildHtmlViewer(inlined, payload.topic);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    return { blob, fileName: `${safeName}.html`, mimeType: 'text/html' };
  }

  if (format === 'svg') {
    const inlined = await Promise.all(svgs.map(inlineSvgImages));
    if (inlined.length === 1) {
      const blob = new Blob([inlined[0]], { type: 'image/svg+xml;charset=utf-8' });
      return { blob, fileName: `${safeName}.svg`, mimeType: 'image/svg+xml' };
    }
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    inlined.forEach((s, i) => zip.file(`slide_${String(i + 1).padStart(2, '0')}.svg`, s));
    const blob = await zip.generateAsync({ type: 'blob' });
    return { blob, fileName: `${safeName}_svgs.zip`, mimeType: 'application/zip' };
  }

  if (format === 'png' || format === 'jpg') {
    const mime = format === 'jpg' ? 'image/jpeg' : 'image/png';
    if (svgs.length === 1) {
      const { blob } = await svgToRasterBlob(svgs[0], aspect.width, aspect.height, mime);
      return { blob, fileName: `${safeName}.${format}`, mimeType: mime };
    }
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    for (let i = 0; i < svgs.length; i += 1) {
      const { blob } = await svgToRasterBlob(svgs[i], aspect.width, aspect.height, mime);
      zip.file(`slide_${String(i + 1).padStart(2, '0')}.${format}`, blob);
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    return { blob, fileName: `${safeName}_${format}s.zip`, mimeType: 'application/zip' };
  }

  if (format === 'zip') {
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    for (let i = 0; i < svgs.length; i += 1) {
      const inlined = await inlineSvgImages(svgs[i]);
      const { blob } = await svgToRasterBlob(inlined, aspect.width, aspect.height, 'image/png');
      zip.file(`slides/slide_${String(i + 1).padStart(2, '0')}.png`, blob);
      zip.file(`svg/slide_${String(i + 1).padStart(2, '0')}.svg`, inlined);
    }
    zip.file('data.json', JSON.stringify(payload, null, 2));
    const blob = await zip.generateAsync({ type: 'blob' });
    return { blob, fileName: `${safeName}_bundle.zip`, mimeType: 'application/zip' };
  }

  if (format === 'pdf') {
    const { jsPDF } = await import('jspdf');
    const orientation = aspect.width >= aspect.height ? 'landscape' : 'portrait';
    const doc = new jsPDF({
      orientation,
      unit: 'px',
      format: [aspect.width, aspect.height],
      hotfixes: ['px_scaling'],
    });

    for (let i = 0; i < svgs.length; i += 1) {
      if (i > 0) doc.addPage([aspect.width, aspect.height], orientation);
      const { dataUrl } = await svgToRasterBlob(svgs[i], aspect.width, aspect.height, 'image/jpeg');
      doc.addImage(dataUrl, 'JPEG', 0, 0, aspect.width, aspect.height, undefined, 'FAST');
    }
    const blob = doc.output('blob');
    return { blob, fileName: `${safeName}.pdf`, mimeType: 'application/pdf' };
  }

  // Default: pptx
  const PptxGenJS = (await import('pptxgenjs')).default;
  const prs = new PptxGenJS();
  prs.defineLayout({
    name: 'CUSTOM_STUDIO',
    width: aspect.pptxWidthIn,
    height: aspect.pptxHeightIn,
  });
  prs.layout = 'CUSTOM_STUDIO';
  prs.title = payload.topic;
  prs.subject = `${payload.keywordName} · ${payload.categoryName}`;

  for (let i = 0; i < svgs.length; i += 1) {
    const { dataUrl } = await svgToRasterBlob(svgs[i], aspect.width, aspect.height, 'image/png');
    const slide = prs.addSlide();
    slide.addImage({
      data: dataUrl,
      x: 0,
      y: 0,
      w: aspect.pptxWidthIn,
      h: aspect.pptxHeightIn,
    });
  }

  const outBlob = (await prs.write({ outputType: 'blob' })) as Blob;
  return {
    blob: outBlob,
    fileName: `${safeName}.pptx`,
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  };
}

export function triggerBlobDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
