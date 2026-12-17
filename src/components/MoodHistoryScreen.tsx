
import { ArrowLeft, History } from 'lucide-react';
import { MOOD_OPTIONS } from '../data/moods';
import { motion, useReducedMotion } from 'motion/react';

export interface MoodHistoryEntry {
  id: string;
  mood_id: string;
  occurred_at: string;
}

interface MoodHistoryScreenProps {
  entries: MoodHistoryEntry[];
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onBack: () => void;
}

const MOOD_COLORS: Record<string, string> = {
  genial: '#eab308',
  bien: '#22a06b',
  aburrido: '#7c6ee6',
  confundido: '#e87a3d',
  enojado: '#df4b48',
  triste: '#388ee5',
};

export function MoodHistoryScreen({
  entries,
  loading,
  error,
  onRetry,
  onBack,
}: MoodHistoryScreenProps) {
  const reduceMotion = useReducedMotion();
  const moodStats = MOOD_OPTIONS.map((mood) => {
    const count = entries.filter(
      (entry) => entry.mood_id === mood.id
    ).length;

    return {
      id: mood.id,
      label: mood.label,
      color: MOOD_COLORS[mood.id] ?? '#9ca3af',
      count,
      percentage:
        entries.length > 0
          ? Math.round((count / entries.length) * 100)
          : 0,
    };
  });

  // Identificar todas las emociones que comparten
  // la frecuencia máxima.
  const highestMoodCount = Math.max(
    0,
    ...moodStats.map((mood) => mood.count)
  );

  const mostFrequentMoods =
    highestMoodCount > 0
      ? moodStats.filter(
          (mood) => mood.count === highestMoodCount
        )
      : [];

  const highestMoodPercentage =
    entries.length > 0
      ? Math.round(
          (highestMoodCount / entries.length) * 100
        )
      : 0;

  // Construir los segmentos de la gráfica circular.
  let currentAngle = 0;

  const chartSegments = moodStats
    .filter((mood) => mood.count > 0)
    .map((mood) => {
      const startAngle = currentAngle;
      const angle = (mood.count / entries.length) * 360;

      currentAngle += angle;

      return {
        ...mood,
        startAngle,
        endAngle: currentAngle,
      };
    });

  const chartGradient =
    chartSegments.length > 0
      ? `conic-gradient(${chartSegments
          .map(
            (segment) =>
              `${segment.color} ${segment.startAngle}deg ${segment.endAngle}deg`
          )
          .join(', ')})`
      : 'conic-gradient(#e9e9e2 0deg 360deg)';

  return (
    <section
      className="screen-enter mx-auto w-full max-w-2xl"
      aria-labelledby="history-heading"
    >
      <div className="mb-6">
        <button
          type="button"
          onClick={onBack}
          className="mb-5 inline-flex min-h-10 items-center gap-2 rounded-full border border-[var(--border-hairline)] bg-white px-4 py-2 text-sm font-semibold text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] focus-visible:ring-offset-2"
        >
          <ArrowLeft
            className="h-4 w-4"
            aria-hidden="true"
          />
          Volver a mi ánimo
        </button>

        <div className="mb-3 flex items-center gap-2 text-[var(--text-secondary)]">
          <History
            className="h-5 w-5"
            aria-hidden="true"
          />
          <span className="text-sm font-semibold">
            Tu registro personal
          </span>
        </div>

        <h1
          id="history-heading"
          className="text-3xl font-bold tracking-tight text-[var(--text-primary)]"
        >
          Mi historial de ánimo
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          Aquí puedes consultar los estados de ánimo que has decidido guardar.
        </p>
      </div>

      {loading ? (
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-white p-8 text-center">
          <p
            className="text-sm text-[var(--text-secondary)]"
            role="status"
          >
            Cargando tu historial...
          </p>
        </div>
      ) : error ? (
        <div
          className="rounded-2xl border border-red-200 bg-white p-6"
          role="alert"
        >
          <p className="text-sm leading-relaxed text-red-700">
            {error}
          </p>

          <button
            type="button"
            onClick={onRetry}
            className="btn-secondary mt-4"
          >
            Intentar nuevamente
          </button>
        </div>
      ) : entries.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-white px-6 py-10 text-center shadow-sm">
          <History
            className="mx-auto h-9 w-9 text-[var(--text-muted)]"
            aria-hidden="true"
          />

          <h2 className="mt-4 text-lg font-semibold text-[var(--text-primary)]">
            Todavía no tienes registros
          </h2>

          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
            Cuando decidas guardar un estado de ánimo, aparecerá aquí.
            Tú eliges qué emociones deseas conservar.
          </p>
        </div>
      ) : (
        <section
          className="rounded-2xl border border-[var(--border-hairline)] bg-white p-5 shadow-sm sm:p-6"
          aria-labelledby="mood-summary-heading"
        >
          <div className="mb-5">
            <h2
              id="mood-summary-heading"
              className="text-lg font-semibold text-[var(--text-primary)]"
            >
              Tu recorrido emocional
            </h2>

            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Distribución de los estados que has guardado durante los últimos 90 días.
            </p>
          </div>

          <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-center sm:gap-10">
            <motion.div
              className="relative h-48 w-48 shrink-0 rounded-full"
              initial={reduceMotion ? false : { opacity: 0, rotate: -90, scale: 0.78 }}
              animate={reduceMotion ? undefined : { opacity: 1, rotate: 0, scale: 1 }}
              transition={{ duration: 0.9, type: 'spring', stiffness: 90, damping: 18 }}
              style={{ background: chartGradient }}
              role="img"
              aria-label={`Distribución de ${entries.length} registros de estados de ánimo`}
            >
              <div className="absolute inset-[23%] flex flex-col items-center justify-center rounded-full bg-white">
                <span className="text-3xl font-bold tracking-tight text-[var(--text-primary)]">
                  {entries.length}
                </span>

                <span className="mt-1 text-xs text-[var(--text-secondary)]">
                  {entries.length === 1 ? 'registro' : 'registros'}
                </span>
              </div>
            </motion.div>

            <div className="w-full min-w-0 flex-1">
              <h3 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
                Estados registrados
              </h3>

              <ul className="space-y-3">
                {moodStats.map((mood) => (
                  <motion.li
                    key={mood.id}
                    className="flex items-center justify-between gap-3"
                    initial={reduceMotion ? false : { opacity: 0, x: 16 }}
                    animate={reduceMotion ? undefined : { opacity: 1, x: 0 }}
                    transition={{ duration: 0.35, delay: reduceMotion ? 0 : moodStats.indexOf(mood) * 0.055 }}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="h-3 w-3 shrink-0 rounded-full"
                        style={{ backgroundColor: mood.color }}
                        aria-hidden="true"
                      />

                      <span className="truncate text-sm text-[var(--text-primary)]">
                        {mood.label}
                      </span>
                    </div>

                    <span className="shrink-0 text-sm tabular-nums text-[var(--text-secondary)]">
                      {mood.count}
                      <span className="ml-1 text-xs">
                        ({mood.percentage}%)
                      </span>
                    </span>
                  </motion.li>
                ))}
              </ul>
            </div>
          </div>

          {mostFrequentMoods.length > 0 && (
            <div className="mt-6 rounded-xl bg-[var(--surface-secondary)] px-4 py-3">
              <p className="text-xs font-medium text-[var(--text-secondary)]">
                {mostFrequentMoods.length > 1
                  ? 'Tus estados de ánimo más frecuentes'
                  : 'Tu estado de ánimo más frecuente'}
              </p>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                {mostFrequentMoods.map((mood) => (
                  <span
                    key={mood.id}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-sm font-semibold text-[var(--text-primary)]"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: mood.color }}
                      aria-hidden="true"
                    />
                    {mood.label}
                  </span>
                ))}
              </div>

              <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                {mostFrequentMoods.length > 1 ? (
                  <>
                    Cada uno de estos estados aparece en{' '}
                    <strong className="font-semibold text-[var(--text-primary)]">
                      {highestMoodCount} de tus {entries.length} registros
                    </strong>{' '}
                    ({highestMoodPercentage}% del total).
                  </>
                ) : (
                  <>
                    Este estado aparece en{' '}
                    <strong className="font-semibold text-[var(--text-primary)]">
                      {highestMoodCount} de tus {entries.length} registros
                    </strong>{' '}
                    ({highestMoodPercentage}% del total).
                  </>
                )}
              </p>
            </div>
          )}
        </section>
      )}
    </section>
  );
}
