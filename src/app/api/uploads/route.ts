import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { getDb, toPlainRows } from '@/lib/db';

const ALLOWED_MIMES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
]);
const MAX_BYTES = 8 * 1024 * 1024; // 8 MB

export async function GET(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const projectId = searchParams.get('projectId');
  const db = getDb();

  if (projectId) {
    const files = toPlainRows(
      db
        .prepare(
          'SELECT id, project_id, file_category, file_name, mime_type, size_bytes, created_at FROM uploaded_files WHERE project_id = ? AND user_id = ? ORDER BY created_at DESC'
        )
        .all(projectId, user.id)
    );
    return NextResponse.json({ files });
  }

  const files = toPlainRows(
    db
      .prepare(
        'SELECT id, project_id, file_category, file_name, mime_type, size_bytes, created_at FROM uploaded_files WHERE user_id = ? ORDER BY created_at DESC'
      )
      .all(user.id)
  );
  return NextResponse.json({ files });
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Sign in required to upload plot files.' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const projectId = (formData.get('projectId') as string | null) || '';
    const fileCategory = (formData.get('fileCategory') as string | null) || 'plot_photo';

    if (!file) {
      return NextResponse.json({ error: 'No file selected.' }, { status: 400 });
    }
    if (!ALLOWED_MIMES.has(file.type)) {
      return NextResponse.json(
        { error: 'Only JPG, PNG, WEBP images and PDF survey plans are supported.' },
        { status: 400 }
      );
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'File exceeds 8 MB maximum size.' },
        { status: 400 }
      );
    }

    const db = getDb();
    if (projectId) {
      const owns = db
        .prepare('SELECT id FROM projects WHERE id = ? AND user_id = ?')
        .get(projectId, user.id);
      if (!owns) {
        return NextResponse.json({ error: 'Project access denied.' }, { status: 403 });
      }
    }

    const uploadsDir = path.resolve(process.cwd(), 'data', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const fileId = crypto.randomUUID();
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
    const storedFileName = `${fileId}-${safeName}`;
    const storagePath = path.join(uploadsDir, storedFileName);

    const bytes = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(storagePath, bytes);

    const now = new Date().toISOString();
    if (projectId) {
      db.prepare(`
        INSERT INTO uploaded_files (
          id, project_id, user_id, file_category, file_name, mime_type, storage_path, size_bytes, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        fileId,
        projectId,
        user.id,
        fileCategory,
        file.name,
        file.type,
        storedFileName,
        file.size,
        now
      );
    }

    return NextResponse.json({
      ok: true,
      file: {
        id: fileId,
        file_name: file.name,
        file_category: fileCategory,
        mime_type: file.type,
        size_bytes: file.size,
        storedFileName,
      },
    });
  } catch (err) {
    console.error('[FILE UPLOAD ERROR]', err);
    return NextResponse.json({ error: 'Upload failed.' }, { status: 500 });
  }
}
