// Типы контента для вопросов и ответов
export type ContentType = 'text' | 'image' | 'audio' | 'video' | 'hints';

// Вопрос
export interface Question {
  price: number;
  type: ContentType;
  question: string;           // текст или URL медиафайла
  questionText?: string;      // текст вопроса (для медиа-вопросов)
  answerType: ContentType;
  answer: string;             // текст или URL медиафайла
  answerText?: string;        // текст ответа (для медиа-ответов)
  hints?: string[];           // подсказки для типа 'hints'
  isAnswered: boolean;        // был ли вопрос уже отвечен
}

// Категория
export interface Category {
  name: string;
  questions: Question[];
}

// Игровой пакет (загружается из JSON)
export interface GamePack {
  title: string;
  categories: Category[];
}

// Состояние игры
export interface GameState {
  pack: GamePack | null;
  currentQuestion: Question | null;
  currentCategory: string | null;
  showAnswer: boolean;
}
