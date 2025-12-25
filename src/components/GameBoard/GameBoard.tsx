import type { Category, Question } from '../../types';
import styles from './GameBoard.module.css';

interface GameBoardProps {
  categories: Category[];
  onSelectQuestion: (category: Category, question: Question) => void;
}

export function GameBoard({ categories, onSelectQuestion }: GameBoardProps) {
  // Находим максимальное количество вопросов в категории
  const maxQuestions = Math.max(...categories.map(c => c.questions.length));

  return (
    <div className={styles.board}>
      {/* Заголовки категорий */}
      <div className={styles.headers}>
        {categories.map((category, idx) => (
          <div key={idx} className={styles.header}>
            {category.name}
          </div>
        ))}
      </div>

      {/* Строки с ценами */}
      {Array.from({ length: maxQuestions }).map((_, rowIdx) => (
        <div key={rowIdx} className={styles.row}>
          {categories.map((category, colIdx) => {
            const question = category.questions[rowIdx];
            
            if (!question) {
              return <div key={colIdx} className={styles.cell} />;
            }

            return (
              <button
                key={colIdx}
                className={`${styles.cell} ${question.isAnswered ? styles.answered : ''}`}
                onClick={() => !question.isAnswered && onSelectQuestion(category, question)}
                disabled={question.isAnswered}
              >
                {question.isAnswered ? '' : question.price}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

