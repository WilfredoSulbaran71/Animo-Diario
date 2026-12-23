
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  Download,
  Gift,
  Link2,
  MessageCircle,
  Share2,
  Sparkles,
  Smartphone,
} from 'lucide-react';
import './GiftCardSection.css';

const SITE_URL = 'https://www.animodiario.site';
const DEFAULT_DEDICATION = 'Hoy puede ser un nuevo comienzo.';
const CARD_BACKGROUND = '/images/gift-card-sunrise.jpg';

function normalizeDedication(value: string): string {
  return (
    value
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .trim()
      .slice(0, 100) || DEFAULT_DEDICATION
  );
}

function createGiftUrl(dedication: string): string {
  return `${SITE_URL}/regalo?m=${encodeURIComponent(dedication)}`;
}

function roundedRectPath(
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.lineTo(x + width - radius, y);
  context.quadraticCurveTo(x + width, y, x + width, y + radius);
  context.lineTo(x + width, y + height - radius);
  context.quadraticCurveTo(
    x + width,
    y + height,
    x + width - radius,
    y + height,
  );
  context.lineTo(x + radius, y + height);
  context.quadraticCurveTo(x, y + height, x, y + height - radius);
  context.lineTo(x, y + radius);
  context.quadraticCurveTo(x, y, x + radius, y);
  context.closePath();
}

function drawCenteredLines(
  context: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;

    if (currentLine && context.measureText(candidate).width > maxWidth) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = candidate;
    }
  }

  if (currentLine) lines.push(currentLine);

  const visibleLines = lines.slice(0, 3);
  const firstY = startY - ((visibleLines.length - 1) * lineHeight) / 2;

  visibleLines.forEach((line, index) => {
    context.fillText(line, centerX, firstY + index * lineHeight);
  });
}

async function createGiftCardImage(
  cleanDedication: string,
  giftUrl: string,
): Promise<string> {
  await Promise.all([
    document.fonts.load('italic 72px "Cormorant Garamond"'),
    document.fonts.load('600 27px "Plus Jakarta Sans"'),
  ]);

  const qrDataUrl = await QRCode.toDataURL(giftUrl, {
    width: 320,
    margin: 1,
    errorCorrectionLevel: 'M',
    color: { dark: '#285B61', light: '#FFFDF7' },
  });

  const qrImage = new Image();
  qrImage.src = qrDataUrl;

  await new Promise<void>((resolve, reject) => {
    qrImage.onload = () => resolve();
    qrImage.onerror = () => reject(new Error('No se pudo generar el código QR.'));
  });

  const background = new Image();
  background.src = CARD_BACKGROUND;

  await new Promise<void>((resolve, reject) => {
    background.onload = () => resolve();
    background.onerror = () => reject(new Error('No se pudo cargar la imagen de la tarjeta.'));
  });

  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 1500;

  const context = canvas.getContext('2d');
  if (!context) throw new Error('No se pudo preparar la tarjeta.');

  context.fillStyle = '#EAF0EC';
  context.fillRect(0, 0, canvas.width, canvas.height);

  const card = { x: 70, y: 70, width: 1060, height: 1360 };

  context.save();
  context.shadowColor = 'rgba(32, 63, 60, 0.18)';
  context.shadowBlur = 34;
  context.shadowOffsetY = 16;
  roundedRectPath(context, card.x, card.y, card.width, card.height, 58);
  context.fillStyle = '#F8F7F1';
  context.fill();
  context.restore();

  context.save();
  roundedRectPath(context, card.x, card.y, card.width, card.height, 58);
  context.clip();

  const scale = Math.max(
    card.width / background.width,
    card.height / background.height,
  );

  const imageWidth = background.width * scale;
  const imageHeight = background.height * scale;

  context.drawImage(
    background,
    card.x + (card.width - imageWidth) / 2,
    card.y + (card.height - imageHeight) / 2,
    imageWidth,
    imageHeight,
  );

  const topWash = context.createLinearGradient(0, card.y, 0, card.y + 620);
  topWash.addColorStop(0, 'rgba(235, 246, 242, 0.86)');
  topWash.addColorStop(0.58, 'rgba(239, 244, 235, 0.48)');
  topWash.addColorStop(1, 'rgba(239, 244, 235, 0)');
  context.fillStyle = topWash;
  context.fillRect(card.x, card.y, card.width, 620);

  const bottomWash = context.createLinearGradient(
    0,
    card.y + 930,
    0,
    card.y + card.height,
  );

  bottomWash.addColorStop(0, 'rgba(248, 246, 235, 0)');
  bottomWash.addColorStop(0.48, 'rgba(248, 246, 235, 0.72)');
  bottomWash.addColorStop(1, 'rgba(250, 247, 237, 0.98)');
  context.fillStyle = bottomWash;
  context.fillRect(
    card.x,
    card.y + 930,
    card.width,
    card.height - 930,
  );

  const centerX = canvas.width / 2;

  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = '#426A70';
  context.font = '600 27px "Plus Jakarta Sans", sans-serif';
  context.fillText('U N   R E G A L O   P A R A   T I', centerX, 205);

  context.fillStyle = '#194F57';

  const dedicationFontSize =
    cleanDedication.length > 78 ? 48 :
    cleanDedication.length > 58 ? 56 :
    cleanDedication.length > 38 ? 66 : 76;

  context.font = `italic ${dedicationFontSize}px "Cormorant Garamond", Georgia, serif`;

  drawCenteredLines(
    context,
    cleanDedication,
    centerX,
    355,
    900,
    dedicationFontSize * 0.98,
  );

  context.fillStyle = '#174F56';
  context.font = '600 88px "Cormorant Garamond", Georgia, serif';
  context.fillText('Ánimo Diario', centerX, 1128);

  context.strokeStyle = '#D9A83E';
  context.lineWidth = 5;
  context.lineCap = 'round';
  context.beginPath();
  context.moveTo(385, 1182);
  context.quadraticCurveTo(centerX, 1196, 815, 1182);
  context.stroke();

  context.fillStyle = '#426A70';
  context.font = '500 25px "Plus Jakarta Sans", sans-serif';
  context.fillText(
    'Un momento para ti, una nueva oportunidad.',
    centerX,
    1210,
  );

  context.drawImage(qrImage, centerX - 54, 1240, 108, 108);

  context.fillStyle = '#285B61';
  context.font = '600 24px "Plus Jakarta Sans", sans-serif';
  context.fillText('www.animodiario.site', centerX, 1370);

  context.restore();

  return canvas.toDataURL('image/png');
}

function dataUrlToFile(dataUrl: string, filename: string): File {
  const [header, encodedData] = dataUrl.split(',');
  const mimeType = header.match(/data:(.*?);base64/)?.[1] || 'image/png';
  const binary = atob(encodedData);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return new File([bytes], filename, { type: mimeType });
}

function downloadDataUrl(dataUrl: string) {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = 'animo-diario-regalo.png';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

export function GiftCardSection() {
  const [dedication, setDedication] = useState(DEFAULT_DEDICATION);
  const [cardImage, setCardImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(true);
  const [feedback, setFeedback] = useState('');
  const [showShareOptions, setShowShareOptions] = useState(false);

  const cleanDedication = normalizeDedication(dedication);
  const giftUrl = createGiftUrl(cleanDedication);

  useEffect(() => {
    let active = true;

    setIsGenerating(true);
    setCardImage(null);

    createGiftCardImage(cleanDedication, giftUrl)
      .then((image) => {
        if (active) setCardImage(image);
      })
      .catch((error: unknown) => {
        console.error('Error generando la tarjeta de regalo:', error);

        if (active) {
          setFeedback(
            'No se pudo generar la tarjeta. Recarga la página e inténtalo nuevamente.',
          );
        }
      })
      .finally(() => {
        if (active) setIsGenerating(false);
      });

    return () => {
      active = false;
    };
  }, [cleanDedication, giftUrl]);

  async function handleShareWithApps() {
    if (!cardImage) return;

    setFeedback('');

    try {
      const file = dataUrlToFile(cardImage, 'animo-diario-regalo.png');

      const shareData = {
        files: [file],
        title: 'Un regalo para ti · Ánimo Diario',
        text: `Te comparto un pequeño mensaje. Abre tu regalo aquí:\n${giftUrl}`,
      };

      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share(shareData);
        setFeedback(
          'La tarjeta se compartió mediante las aplicaciones compatibles.',
        );
      } else {
        downloadDataUrl(cardImage);
        setFeedback(
          'Este navegador no permite compartir archivos directamente. Descargamos la tarjeta para que puedas adjuntarla.',
        );
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;

      console.error('No se pudo compartir la tarjeta:', error);

      setFeedback(
        'No se pudo abrir el menú de compartir. Puedes descargar la imagen y adjuntarla manualmente.',
      );
    }
  }

  function handleShareWithWhatsAppWeb() {
    const message = `Te comparto un pequeño mensaje. Abre tu regalo aquí:\n${giftUrl}`;

    const whatsappUrl =
      `https://web.whatsapp.com/send?text=${encodeURIComponent(message)}`;

    const openedWindow = window.open(whatsappUrl, '_blank');

    if (openedWindow) {
      openedWindow.opener = null;

      setFeedback(
        'WhatsApp Web se abrió con el mensaje y el enlace de tu tarjeta. Adjunta la imagen descargada si también quieres enviarla.',
      );
    } else {
      setFeedback(
        `El navegador bloqueó la ventana. Copia este enlace y ábrelo en WhatsApp Web: ${giftUrl}`,
      );
    }
  }

  async function handleShareLink() {
    setFeedback('');

    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Un regalo para ti · Ánimo Diario',
          text: 'Te comparto un pequeño mensaje. Abre tu regalo aquí:',
          url: giftUrl,
        });

        setFeedback('El enlace individual está listo para compartir.');
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(giftUrl);
        setFeedback('Enlace individual copiado. Ya puedes pegarlo donde quieras.');
      } else {
        setFeedback(`Copia este enlace para compartirlo: ${giftUrl}`);
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;

      setFeedback(
        `No se pudo compartir automáticamente. Copia este enlace: ${giftUrl}`,
      );
    }
  }

  return (
    <section className="gift-card-section" aria-labelledby="gift-card-title">
      <div className="gift-card-container">
        <div className="gift-card-copy">
          <span className="gift-card-eyebrow">
            <Sparkles size={15} aria-hidden="true" />
            Un detalle que puede alegrar el día
          </span>

          <h2 id="gift-card-title" className="gift-card-heading">
            Regala un momento de ánimo.
          </h2>

          <p className="gift-card-description">
            A veces, unas pocas palabras llegan justo cuando alguien las necesita.
            Personaliza esta tarjeta y compártela con esa persona especial.
          </p>

          <label className="gift-card-label" htmlFor="gift-card-dedication">
            Escribe tu dedicatoria
          </label>

          <textarea
            id="gift-card-dedication"
            className="gift-card-textarea"
            value={dedication}
            onChange={(event) => {
              setDedication(event.target.value.slice(0, 100));
              setFeedback('');
              setShowShareOptions(false);
            }}
            maxLength={100}
            rows={3}
            placeholder="Escribe unas palabras para esa persona..."
          />

          <span className="gift-card-counter">
            {dedication.length}/100 caracteres
          </span>

          <div className="gift-card-actions">
            <button
              type="button"
              className="gift-card-button gift-card-button--primary"
              onClick={() => {
                setShowShareOptions((visible) => !visible);
                setFeedback('');
              }}
              disabled={!cardImage || isGenerating}
              aria-expanded={showShareOptions}
              aria-controls="gift-card-share-options"
            >
              <Share2 size={18} aria-hidden="true" />
              Compartir tarjeta
            </button>

            <button
              type="button"
              className="gift-card-button gift-card-button--secondary"
              onClick={() => {
                if (cardImage) {
                  downloadDataUrl(cardImage);
                  setFeedback(
                    'Tarjeta descargada. El código QR abre esta misma tarjeta personalizada.',
                  );
                }
              }}
              disabled={!cardImage || isGenerating}
            >
              <Download size={17} aria-hidden="true" />
              Descargar imagen
            </button>

            <button
              type="button"
              className="gift-card-link-button"
              onClick={handleShareLink}
            >
              <Link2 size={16} aria-hidden="true" />
              Compartir solo el enlace
            </button>
          </div>

          {showShareOptions && (
            <div
              id="gift-card-share-options"
              className="gift-card-share-options"
              role="group"
              aria-label="Métodos para compartir la tarjeta"
            >
              <button
                type="button"
                className="gift-card-share-option"
                onClick={handleShareWithApps}
              >
                <Smartphone size={17} aria-hidden="true" />
                <span>
                  <strong>Compartir con aplicaciones</strong>
                  <small>Abre el menú de compartir del dispositivo.</small>
                </span>
              </button>

              <button
                type="button"
                className="gift-card-share-option"
                onClick={handleShareWithWhatsAppWeb}
              >
                <MessageCircle size={17} aria-hidden="true" />
                <span>
                  <strong>Compartir por WhatsApp Web</strong>
                  <small>Abre WhatsApp Web con el mensaje y el enlace.</small>
                </span>
              </button>
            </div>
          )}

          <p className="gift-card-feedback" role="status" aria-live="polite">
            {isGenerating ? 'Preparando tu tarjeta...' : feedback}
          </p>
        </div>

        <div className="gift-card-preview-wrap">
          <div className="gift-card-preview-heading">
            <Gift size={17} aria-hidden="true" />
            Así se verá tu regalo
          </div>

          <div className="gift-card-preview-frame">
            {cardImage ? (
              <img
                src={cardImage}
                alt="Tarjeta de regalo de Ánimo Diario con un amanecer y una dedicatoria personalizable."
                className="gift-card-preview-image"
              />
            ) : (
              <div
                className="gift-card-preview-placeholder"
                aria-label="Generando tarjeta"
              >
                <Sparkles size={24} />
                <span>Preparando tu tarjeta...</span>
              </div>
            )}
          </div>

          <p className="gift-card-preview-note">
            Una tarjeta vertical, con espacio alrededor y lista para compartir.
          </p>
        </div>
      </div>
    </section>
  );
}
