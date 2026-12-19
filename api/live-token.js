module.exports = async (req, res) => {
    if (req.method !== 'POST' && req.method !== 'OPTIONS') {
        res.setHeader('Allow', 'POST, OPTIONS');
        return res.status(405).json({ error: 'Method not allowed.' });
    }

    const { onRequestOptions, onRequestPost } = await import('../portfolio-ca-nhan/functions/api/live-token.js');
    const handler = req.method === 'OPTIONS' ? onRequestOptions : onRequestPost;
    const headers = new Headers();
    if (req.headers.origin) headers.set('Origin', req.headers.origin);
    const response = await handler({ request: { headers }, env: process.env });

    response.headers.forEach((value, name) => res.setHeader(name, value));
    res.status(response.status);
    return res.end(await response.text());
};
