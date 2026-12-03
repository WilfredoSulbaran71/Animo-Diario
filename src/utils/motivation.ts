export interface QuoteSelectionResult {
  nextIndex: number;
  updatedSeenIndices: number[];
}

export function pickRandomUnseenQuoteIndex(
  totalQuotes: number,
  seenIndices: number[],
  currentIndex: number | null
): QuoteSelectionResult {
  if (totalQuotes <= 1) {
    return { nextIndex: 0, updatedSeenIndices: [0] };
  }

  let available = Array.from({ length: totalQuotes }, (_, index) => index).filter(
    (index) => !seenIndices.includes(index)
  );

  // If all quotes in this category were already shown, reset the cycle
  // while still avoiding repeating the exact current quote immediately.
  let nextSeenBase = seenIndices;
  if (available.length === 0) {
    nextSeenBase = [];
    available = Array.from({ length: totalQuotes }, (_, index) => index).filter(
      (index) => index !== currentIndex
    );
  }

  const randomPos = Math.floor(Math.random() * available.length);
  const nextIndex = available[randomPos];

  return {
    nextIndex,
    updatedSeenIndices: [...nextSeenBase, nextIndex],
  };
}

function copyViaTextareaFallback(text: string): boolean {
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const success = document.execCommand('copy');
    document.body.removeChild(textarea);
    return success;
  } catch {
    return false;
  }
}

export async function shareQuote(
  quote: string,
  moodLabel: string
): Promise<'shared' | 'copied' | 'failed'> {
  const shareText = `“${quote}”\n\n— Ánimo Diario (${moodLabel})`;

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        title: 'Ánimo Diario',
        text: shareText,
      });
      return 'shared';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return 'failed';
      }
      // Fall through to clipboard fallback if Web Share is blocked or unavailable in context
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(shareText);
      return 'copied';
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document !== 'undefined' && copyViaTextareaFallback(shareText)) {
    return 'copied';
  }

  return 'failed';
}
