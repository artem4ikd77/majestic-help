export type LawCategory =
  | 'codes'
  | 'constitutional'
  | 'laws'
  | 'charters';

export interface PenaltyInfo {
  /** Розыск (1-5 звезд) */
  stars?: number;
  /** Срок лишения свободы в месяцах ФТ / КПЗ */
  prisonMonths?: number;
  /** Сумма штрафа в долларах ($) */
  fine?: number;
  /** Диапазон или текстовое описание санкции */
  fineLabel?: string;
  /** Допустим ли выход под залог */
  bailAllowed?: boolean;
  /** Сумма залога ($) */
  bailAmount?: number;
  /** Аннулирование лицензий / судимость */
  criminalRecord?: boolean;
  /** Уровень юрисдикции */
  jurisdiction?: 'Региональная' | 'Федеральная' | 'Суд / Прокуратура' | 'Административная';
}

export interface LawArticle {
  id: string;
  number: string;
  title: string;
  content: string[];
  note?: string;
  verifiedSource?: string;
  penalty?: PenaltyInfo;
}

export interface LawChapter {
  id: string;
  number: string;
  title: string;
  articles: LawArticle[];
}

export interface LawDocument {
  id: string;
  slug: string;
  shortName: string;
  title: string;
  category: LawCategory;
  updatedAt: string;
  authority: string;
  verificationNote?: string;
  summary: string;
  chapters: LawChapter[];
}

export interface DetentionStage {
  id: string;
  step: number;
  title: string;
  requirement: string;
  legalBasis: string;
  criticalNote?: string;
}

export interface ChargeItem {
  lawId: string;
  lawShortName: string;
  articleId: string;
  articleNumber: string;
  articleTitle: string;
  penalty: PenaltyInfo;
}

export interface AssistantMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
}
