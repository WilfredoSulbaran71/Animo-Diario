export type MoodId =
  | 'genial'
  | 'bien'
  | 'aburrido'
  | 'confundido'
  | 'enojado'
  | 'triste';

export type ScreenStep =
  | 'setup'
  | 'welcome'
  | 'selection'
  | 'motivation'
  | 'history';

export interface MoodOption {
  id: MoodId;
  label: string;
  imageSrc: string;
  imageAlt: string;
  fallbackColorClass: string;
  quotes: string[];
  farewell: string;
}