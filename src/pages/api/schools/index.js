import fs from 'fs';
import path from 'path';
import { getPool, ensureSchema } from '../../../lib/db';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '15mb',
    },
  },
};

function parseBase64Image(dataUrl) {
  if (!dataUrl) return null;
  const matches = dataUrl.match(/^data:(image\/(png|jpe?g|gif|webp));base64,(.+)$/i);
  if (!matches) return null;
  const mime = matches[1];
  const buffer = Buffer.from(matches[3], 'base64');
  let ext = 'png';
  if (mime.includes('jpeg') || mime.includes('jpg')) ext = 'jpg';
  else if (mime.includes('gif')) ext = 'gif';
  else if (mime.includes('webp')) ext = 'webp';
  return { buffer, ext };
}

export default async function handler(req, res) {
  try {
    const pool = getPool();
    await ensureSchema();

    if (req.method === 'POST') {
      const { name, address, city, state, contact, email_id, image } = req.body || {};

      if (!name || typeof name !== 'string' || !email_id || typeof email_id !== 'string') {
        return res.status(400).json({ ok: false, message: 'Name and valid email are required.' });
      }

      if (email_id && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email_id)) {
        return res.status(400).json({ ok: false, message: 'Invalid email format.' });
      }

      let contactNum = null;
      if (contact !== undefined && contact !== null && contact !== '') {
        const parsed = Number(contact);
        if (!Number.isFinite(parsed) || parsed < 0) {
          return res.status(400).json({ ok: false, message: 'Contact must be a positive number.' });
        }
        contactNum = Math.trunc(parsed);
      }

      let imagePath = null;
      const { imageUrl } = req.body || {};
      const isHttpUrl = (u) => typeof u === 'string' && /^https?:\/\//i.test(u);

      if (image && image.dataUrl) {
        const parsed = parseBase64Image(image.dataUrl);
        if (!parsed) {
          return res.status(400).json({ ok: false, message: 'Invalid image data.' });
        }
        const uploadsDir = path.join(process.cwd(), 'public', 'schoolImages');
        await fs.promises.mkdir(uploadsDir, { recursive: true });
        const baseName = (image.fileName && typeof image.fileName === 'string') ? path.parse(image.fileName).name.replace(/[^a-z0-9_-]/gi, '') : 'school';
        const fileName = `${baseName}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${parsed.ext}`;
        const filePath = path.join(uploadsDir, fileName);
        await fs.promises.writeFile(filePath, parsed.buffer);
        imagePath = `/schoolImages/${fileName}`;
      } else if (isHttpUrl(imageUrl)) {
        imagePath = imageUrl.trim();
      } else {
        imagePath = '/schoolImages/placeholder.svg';
      }

      const [result] = await pool.execute(
        'INSERT INTO schools (name, address, city, state, contact, image, email_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [name || null, address || null, city || null, state || null, contactNum, imagePath, email_id || null]
      );

      return res.status(201).json({ ok: true, id: result.insertId });
    }

    if (req.method === 'GET') {
      const [rows] = await pool.query('SELECT id, name, address, city, image FROM schools ORDER BY id DESC');
      return res.status(200).json({ ok: true, data: rows });
    }

    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).json({ ok: false, message: 'Method Not Allowed' });
  } catch (err) {
    console.error('API /api/schools error:', err);
    return res.status(500).json({ ok: false, message: 'Internal Server Error' });
  }
}
