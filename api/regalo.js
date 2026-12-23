
function escapeHtml(value) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export default function handler(req, res) {
  const requestUrl = new URL(
    req.url || '/regalo',
    'https://www.animodiario.site'
  );

  const rawDedication = requestUrl.searchParams.get('m') || '';

  const dedication = rawDedication
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, 100) || 'Hoy puede ser un nuevo comienzo.';

  const safeDedication = escapeHtml(dedication);
  const encodedDedication = encodeURIComponent(dedication);

  const siteUrl = 'https://www.animodiario.site';
  const giftUrl = `${siteUrl}/regalo?m=${encodedDedication}`;
  const invitationUrl = `${siteUrl}/?regalo=${encodedDedication}#solicitar-invitacion`;

  // Imagen de vista previa para WhatsApp.
  const ogImageUrl = `${siteUrl}/og-animo-diario.jpg`;

  // Fotografía de fondo de la tarjeta.
  const cardImageUrl = `${siteUrl}/images/gift-card-sunrise.jpg`;

  const title = 'Alguien tiene un regalo para ti · Ánimo Diario';
  const description = `“${dedication}” — Una pequeña invitación para descubrir Ánimo Diario.`;
  const safeDescription = escapeHtml(description);

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader(
    'Cache-Control',
    'public, s-maxage=300, stale-while-revalidate=600'
  );
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  res.status(200).send(`<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">

  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${safeDescription}">
  <link rel="canonical" href="${escapeHtml(giftUrl)}">

  <meta property="og:locale" content="es_ES">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Ánimo Diario">
  <meta property="og:url" content="${escapeHtml(giftUrl)}">
  <meta property="og:title" content="${escapeHtml(title)}">
  <meta property="og:description" content="${safeDescription}">
  <meta property="og:image" content="${ogImageUrl}">
  <meta property="og:image:secure_url" content="${ogImageUrl}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(title)}">
  <meta name="twitter:description" content="${safeDescription}">
  <meta name="twitter:image" content="${ogImageUrl}">
  <meta name="theme-color" content="#f7f7f4">

  <style>
    * { box-sizing: border-box; }

    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      background: #f3f5ef;
      color: #294d46;
      font-family: Arial, sans-serif;
    }

    .card {
      width: min(100%, 420px);
      overflow: hidden;
      border: 1px solid #e1e8df;
      border-radius: 26px;
      background: #fbfaf5;
      box-shadow: 0 20px 60px rgba(37,74,63,.12);
      text-align: center;
    }

    .hero {
      padding: 34px 28px 22px;
      background: linear-gradient(180deg,#e7f1ee,#f5e9e2);
    }

    .eyebrow {
      font-size: 11px;
      letter-spacing: .16em;
      text-transform: uppercase;
      color: #678078;
    }

    .message {
      margin: 18px 0 0;
      font-family: Georgia,serif;
      font-size: 27px;
      font-style: italic;
      line-height: 1.25;
      color: #285b61;
      overflow-wrap: anywhere;
    }

    .sunrise {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 1200/630;
      object-fit: cover;
    }

    .footer { padding: 24px 24px 28px; }

    .brand {
      margin: 0;
      font-family: Georgia,serif;
      font-size: 31px;
      color: #285b61;
    }

    .copy {
      margin: 9px 0 22px;
      font-size: 14px;
      line-height: 1.6;
      color: #6b7c72;
    }

    .button {
      display: inline-block;
      padding: 14px 22px;
      border-radius: 999px;
      background: #155b55;
      color: #fff;
      text-decoration: none;
      font-size: 14px;
      font-weight: bold;
    }

    .button:hover { background: #104a45; }

    .url {
      margin: 18px 0 0;
      font-size: 12px;
      color: #718078;
    }

    @media(max-width:420px) {
      body { padding: 14px; }
      .hero { padding: 28px 20px 18px; }
      .message { font-size: 24px; }
    }
  </style>
</head>
<body>
  <main class="card">
    <header class="hero">
      <div class="eyebrow">Un pequeño regalo para ti</div>
      <p class="message">${safeDedication}</p>
    </header>

    <img
      class="sunrise"
      src="${cardImageUrl}"
      alt="Amanecer sobre las nubes"
    >

    <section class="footer">
      <h1 class="brand">Ánimo Diario</h1>
      <p class="copy">Un momento para ti, una nueva oportunidad.</p>
      <a class="button" href="${escapeHtml(invitationUrl)}">
        Solicitar una invitación
      </a>
      <p class="url">www.animodiario.site</p>
    </section>
  </main>
</body>
</html>`);
}
