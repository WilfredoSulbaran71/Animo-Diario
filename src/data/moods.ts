import { MoodOption } from '../types/mood';
import quotesCatalog from './quotes.json';

export const MOOD_OPTIONS: MoodOption[] = [
  {
    id: 'genial',
    label: 'Genial',
    imageSrc: '/src/assets/images/clay_mood_genial_1796269134502.jpg',
    imageAlt: 'Personaje 3D de plastilina amarilla saltando con una sonrisa enorme',
    fallbackColorClass: 'bg-amber-100 text-amber-900',
    quotes: quotesCatalog.genial,
    farewell: 'Que esta gran energía te acompañe durante todo el día. ¡Disfrútalo mucho!',
  },
  {
    id: 'bien',
    label: 'Bien',
    imageSrc: '/src/assets/images/clay_mood_bien_1796269136225.jpg',
    imageAlt: 'Personaje 3D de plastilina verde menta con expresión tranquila y sonrisa amable',
    fallbackColorClass: 'bg-emerald-100 text-emerald-900',
    quotes: quotesCatalog.bien,
    farewell: 'Sigue caminando con esa serenidad tan tuya. ¡Que tengas una jornada muy amable!',
  },
  {
    id: 'aburrido',
    label: 'Aburrido',
    imageSrc: '/src/assets/images/clay_mood_aburrido_1796269136110.jpg',
    imageAlt: 'Personaje 3D de plastilina lavanda con expresión somnolienta y poca energía',
    fallbackColorClass: 'bg-indigo-100 text-indigo-900',
    quotes: quotesCatalog.aburrido,
    farewell: 'Ojalá aparezca hoy una pequeña sorpresa que te devuelva la chispa. ¡Ánimo!',
  },
  {
    id: 'confundido',
    label: 'Confundido',
    imageSrc: '/src/assets/images/clay_mood_confundido_1796269136595.jpg',
    imageAlt: 'Personaje 3D de plastilina durazno rascándose la cabeza con ojos desorientados',
    fallbackColorClass: 'bg-orange-100 text-orange-900',
    quotes: quotesCatalog.confundido,
    farewell: 'Paso a paso todo se irá aclarando. Confía en tu criterio y tómate tu tiempo.',
  },
  {
    id: 'enojado',
    label: 'Enojado',
    imageSrc: '/src/assets/images/clay_mood_enojado_1796269137222.jpg',
    imageAlt: 'Personaje 3D de plastilina rojo coral con cejas fruncidas y expresión graciosa de enfado',
    fallbackColorClass: 'bg-rose-100 text-rose-900',
    quotes: quotesCatalog.enojado,
    farewell: 'Ojalá el resto del día te traiga aire fresco y momentos más ligeros. ¡Cuídate mucho!',
  },
  {
    id: 'triste',
    label: 'Triste',
    imageSrc: '/src/assets/images/clay_mood_triste_1796269137004.jpg',
    imageAlt: 'Personaje 3D de plastilina azul cielo con expresión tierna y melancólica',
    fallbackColorClass: 'bg-sky-100 text-sky-900',
    quotes: quotesCatalog.triste,
    farewell: 'Te mando un abrazo tranquilo desde aquí. Mañana será otro comienzo, ve a tu ritmo.',
  },
];
