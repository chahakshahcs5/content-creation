import type { BlockTemplateRecord } from '@/types/blocks';
import type {
  BrandThemeRecord,
  CoverTemplateRecord,
  GeneratedProjectRecord,
  TemplateRecord,
} from '@/types/studio';

export async function fetchBlockTemplates(params?: {
  kind?: string;
  keyword?: string;
  category?: string;
  search?: string;
}): Promise<BlockTemplateRecord[]> {
  const qs = new URLSearchParams();
  if (params?.kind) qs.set('kind', params.kind);
  if (params?.keyword) qs.set('keyword', params.keyword);
  if (params?.category) qs.set('category', params.category);
  if (params?.search) qs.set('search', params.search);
  const res = await fetch(`/api/studio/templates?${qs.toString()}`);
  if (!res.ok) throw new Error('Failed loading templates');
  const data = await res.json();
  return data.items || [];
}

export async function fetchBlockTemplate(id: string): Promise<BlockTemplateRecord> {
  const res = await fetch(`/api/studio/templates/${id}`);
  if (!res.ok) throw new Error('Template not found');
  const data = await res.json();
  return data.item;
}

export async function saveBlockTemplate(
  payload: Partial<BlockTemplateRecord>
): Promise<BlockTemplateRecord> {
  const res = await fetch('/api/studio/templates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed saving template');
  }
  const data = await res.json();
  return data.item;
}

export async function updateBlockTemplate(
  id: string,
  payload: Partial<BlockTemplateRecord>
): Promise<BlockTemplateRecord> {
  const res = await fetch(`/api/studio/templates/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed updating template');
  }
  const data = await res.json();
  return data.item;
}

export async function deleteBlockTemplate(id: string): Promise<void> {
  const res = await fetch(`/api/studio/templates/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed deleting template');
  }
}

export async function fetchStudioTemplates(params?: {
  kind?: string;
  keyword?: string;
  category?: string;
  search?: string;
}): Promise<TemplateRecord[]> {
  const qs = new URLSearchParams();
  if (params?.kind) qs.set('kind', params.kind);
  if (params?.keyword) qs.set('keyword', params.keyword);
  if (params?.category) qs.set('category', params.category);
  if (params?.search) qs.set('search', params.search);
  const res = await fetch(`/api/studio/templates?${qs.toString()}`);
  if (!res.ok) throw new Error('Failed loading templates');
  const data = await res.json();
  return data.items || [];
}

export async function fetchStudioThemes(params?: {
  polarity?: string;
  style?: string;
  keyword?: string;
  custom?: boolean;
}): Promise<BrandThemeRecord[]> {
  const qs = new URLSearchParams();
  if (params?.polarity) qs.set('polarity', params.polarity);
  if (params?.style) qs.set('style', params.style);
  if (params?.keyword) qs.set('keyword', params.keyword);
  if (params?.custom) qs.set('custom', 'true');
  const res = await fetch(`/api/studio/themes?${qs.toString()}`);
  if (!res.ok) throw new Error('Failed loading themes');
  const data = await res.json();
  return data.items || [];
}

export async function createCustomTheme(payload: Partial<BrandThemeRecord>): Promise<BrandThemeRecord> {
  const res = await fetch('/api/studio/themes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed saving custom theme');
  }
  const data = await res.json();
  return data.item;
}

export async function updateThemeRecord(
  id: string,
  payload: Partial<BrandThemeRecord>
): Promise<BrandThemeRecord> {
  const res = await fetch(`/api/studio/themes/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed updating theme');
  }
  const data = await res.json();
  return data.item;
}

export async function deleteCustomTheme(id: string): Promise<void> {
  const res = await fetch(`/api/studio/themes/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed deleting theme');
  }
}

export async function fetchStudioCovers(params?: {
  keyword?: string;
  style?: string;
  category?: string;
  custom?: boolean;
}): Promise<CoverTemplateRecord[]> {
  const qs = new URLSearchParams();
  if (params?.keyword) qs.set('keyword', params.keyword);
  if (params?.style) qs.set('style', params.style);
  if (params?.category) qs.set('category', params.category);
  if (params?.custom) qs.set('custom', 'true');
  const res = await fetch(`/api/studio/covers?${qs.toString()}`);
  if (!res.ok) throw new Error('Failed loading covers');
  const data = await res.json();
  return data.items || [];
}

export async function createCustomCover(
  payload: Partial<CoverTemplateRecord>
): Promise<CoverTemplateRecord> {
  const res = await fetch('/api/studio/covers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed saving custom cover');
  }
  const data = await res.json();
  return data.item;
}

export async function deleteCustomCover(id: string): Promise<void> {
  const res = await fetch(`/api/studio/covers/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed deleting cover');
  }
}

export async function uploadStudioAsset(
  file: File | Blob,
  fileName: string,
  folder: string
): Promise<{ storagePath: string; publicUrl: string; sizeBytes: number }> {
  const mime = (file as File).type || 'application/octet-stream';
  const signRes = await fetch('/api/upload-url', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fileName, folder, contentType: mime }),
  });
  if (!signRes.ok) {
    const err = await signRes.json().catch(() => ({}));
    throw new Error(err.error || 'Failed preparing upload URL');
  }
  const { storagePath, signedUrl, publicUrl } = await signRes.json();

  const putRes = await fetch(signedUrl, {
    method: 'PUT',
    headers: { 'Content-Type': mime },
    body: file,
  });
  if (!putRes.ok) {
    throw new Error(`Direct storage upload failed (HTTP ${putRes.status})`);
  }

  return {
    storagePath,
    publicUrl,
    sizeBytes: file.size,
  };
}

export async function fetchGeneratedProjects(params?: {
  kind?: string;
  keyword?: string;
  limit?: number;
}): Promise<GeneratedProjectRecord[]> {
  const qs = new URLSearchParams();
  if (params?.kind) qs.set('kind', params.kind);
  if (params?.keyword) qs.set('keyword', params.keyword);
  if (params?.limit) qs.set('limit', String(params.limit));
  const res = await fetch(`/api/studio/projects?${qs.toString()}`);
  if (!res.ok) throw new Error('Failed loading projects');
  const data = await res.json();
  return data.items || [];
}

export async function fetchGeneratedProject(id: string): Promise<GeneratedProjectRecord> {
  const res = await fetch(`/api/studio/projects/${id}`);
  if (!res.ok) throw new Error('Project not found');
  const data = await res.json();
  return data.item;
}

export async function saveGeneratedProject(
  payload: Partial<GeneratedProjectRecord>
): Promise<GeneratedProjectRecord> {
  const res = await fetch('/api/studio/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed saving project');
  }
  const data = await res.json();
  return data.item;
}

export async function deleteGeneratedProject(id: string): Promise<void> {
  const res = await fetch(`/api/studio/projects/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed deleting project');
}

export async function sendStudioExportToPost(payload: {
  storagePath: string;
  fileName: string;
  mimeType: string;
  caption: string;
  hashtags: string[];
  sources: Array<{ title: string; url?: string | null }>;
  altText?: string | null;
  action: 'draft' | 'process' | 'publish';
  projectId?: string | null;
}): Promise<{ id: string; status: string; instagramUrl?: string; warning?: string }> {
  const res = await fetch('/api/studio/publish-post', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed publishing studio project');
  }
  return res.json();
}
