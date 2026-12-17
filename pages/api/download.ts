import type { NextApiRequest, NextApiResponse } from 'next';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { url, filename } = req.query;

  if (!url || typeof url !== 'string') {
    return res.status(400).json({ error: 'URL parameter is required' });
  }

  try {
    const fileResponse = await fetch(url);

    if (!fileResponse.ok) {
      return res.status(fileResponse.status).json({ error: 'Failed to fetch file from storage' });
    }

    const contentType = fileResponse.headers.get('content-type') || 'application/octet-stream';
    const downloadName =
      (typeof filename === 'string' && filename) || url.split('/').pop() || 'download';

    res.setHeader('Content-Type', contentType);
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${encodeURIComponent(downloadName)}"`
    );

    const arrayBuffer = await fileResponse.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    return res.status(200).send(buffer);
  } catch (error) {
    console.error('API download error:', error);
    return res.status(500).json({ error: 'Failed to process file download' });
  }
}
