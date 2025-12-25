import { useState, useRef } from 'react';
import { GameBoard } from './components/GameBoard';
import { Snowflakes } from './components/Snowflakes';
import type { GamePack, Question, Category } from './types';

interface GameState {
  pack: GamePack | null;
  currentQuestion: Question | null;
  currentCategory: string | null;
  showAnswer: boolean;
  hintsShown: number; // количество показанных подсказок
}

// Компонент для отображения контента (текст/изображение/аудио/видео)
function ContentDisplay({ 
  type, 
  content, 
  text,
  className,
  videoRef
}: { 
  type: string; 
  content: string; 
  text?: string;
  className: string;
  videoRef?: React.RefObject<HTMLVideoElement | null>;
}) {
  if (type === 'image') {
    return (
      <div className={className}>
        {text && <div className="content-text">{text}</div>}
        <img src={content} alt="" className="content-image" />
      </div>
    );
  }
  
  if (type === 'audio') {
    return (
      <div className={className}>
        {text && <div className="content-text">{text}</div>}
        <audio src={content} controls className="content-audio" />
      </div>
    );
  }
  
  if (type === 'video') {
    return (
      <div className={className}>
        {text && <div className="content-text">{text}</div>}
        <video ref={videoRef} src={content} controls autoPlay className="content-video" />
      </div>
    );
  }
  
  return <div className={className}>{content}</div>;
}

// Компонент для отображения подсказок
function HintsDisplay({ 
  hints, 
  hintsShown,
  question 
}: { 
  hints: string[]; 
  hintsShown: number;
  question: string;
}) {
  return (
    <div className="question hints-question">
      <div className="hints-title">{question}</div>
      <ul className="hints-list">
        {hints.slice(0, hintsShown).map((hint, idx) => (
          <li key={idx} className="hint-item">{hint}</li>
        ))}
      </ul>
    </div>
  );
}

function App() {
  const [gameState, setGameState] = useState<GameState>({
    pack: null,
    currentQuestion: null,
    currentCategory: null,
    showAnswer: false,
    hintsShown: 1,
  });
  
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleReplayVideo = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
    }
  };

  const handleLoadPack = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    const pack: GamePack = JSON.parse(text);
    
    // Инициализируем isAnswered = false для всех вопросов
    pack.categories.forEach(category => {
      category.questions.forEach(question => {
        question.isAnswered = false;
      });
    });

    setGameState(prev => ({ ...prev, pack }));
  };

  const handleSelectQuestion = (category: Category, question: Question) => {
    setGameState(prev => ({
      ...prev,
      currentQuestion: question,
      currentCategory: category.name,
      showAnswer: false,
      hintsShown: 1, // начинаем с 1 подсказки
    }));
  };

  const handleCloseQuestion = () => {
    // Помечаем вопрос как отвеченный
    if (gameState.currentQuestion) {
      gameState.currentQuestion.isAnswered = true;
    }
    
    setGameState(prev => ({
      ...prev,
      currentQuestion: null,
      currentCategory: null,
      showAnswer: false,
      hintsShown: 1,
    }));
  };

  const handleShowAnswer = () => {
    setGameState(prev => ({ ...prev, showAnswer: true }));
  };

  const handleShowHint = () => {
    setGameState(prev => ({ ...prev, hintsShown: prev.hintsShown + 1 }));
  };

  // Вычисляем текущую цену для вопросов с подсказками
  const getCurrentPrice = () => {
    if (!gameState.currentQuestion) return 0;
    
    if (gameState.currentQuestion.type === 'hints') {
      // Цена уменьшается на 100 за каждую дополнительную подсказку
      const reduction = (gameState.hintsShown - 1) * 100;
      return Math.max(100, gameState.currentQuestion.price - reduction);
    }
    
    return gameState.currentQuestion.price;
  };

  const currentPrice = getCurrentPrice();
  const isHintsQuestion = gameState.currentQuestion?.type === 'hints';
  const totalHints = gameState.currentQuestion?.hints?.length || 0;
  const canShowMoreHints = isHintsQuestion && gameState.hintsShown < totalHints;

  return (
    <div className="app">
      <Snowflakes />
      
      {!gameState.pack ? (
        <div className="loader">
          <h1>🎉 2025 Party</h1>
          <p>Загрузите пакет вопросов для начала игры</p>
          <label className="load-button">
            Выбрать файл
            <input 
              type="file" 
              accept=".json" 
              onChange={handleLoadPack}
              hidden 
            />
          </label>
        </div>
      ) : (
        <div 
          className="game"
          style={{ '--columns': gameState.pack.categories.length } as React.CSSProperties}
        >
          <h1>{gameState.pack.title}</h1>
          
          <GameBoard 
            categories={gameState.pack.categories}
            onSelectQuestion={handleSelectQuestion}
          />

          {/* Модальное окно вопроса */}
          {gameState.currentQuestion && (
            <div className="modal-overlay" onClick={handleCloseQuestion}>
              <div className="modal" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <span className="modal-category">{gameState.currentCategory}</span>
                  <span className="modal-price">{currentPrice}</span>
                </div>
                
                <div className="modal-content">
                  {!gameState.showAnswer ? (
                    isHintsQuestion && gameState.currentQuestion.hints ? (
                      <HintsDisplay
                        hints={gameState.currentQuestion.hints}
                        hintsShown={gameState.hintsShown}
                        question={gameState.currentQuestion.question}
                      />
                    ) : (
                      <ContentDisplay
                        type={gameState.currentQuestion.type}
                        content={gameState.currentQuestion.question}
                        text={gameState.currentQuestion.questionText}
                        className="question"
                        videoRef={videoRef}
                      />
                    )
                  ) : (
                    <ContentDisplay
                      type={gameState.currentQuestion.answerType}
                      content={gameState.currentQuestion.answer}
                      text={gameState.currentQuestion.answerText}
                      className="answer"
                      videoRef={videoRef}
                    />
                  )}
                </div>

                <div className="modal-actions">
                  {!gameState.showAnswer ? (
                    <>
                      {gameState.currentQuestion.type === 'video' && (
                        <button className="btn btn-secondary" onClick={handleReplayVideo}>
                          Повторить
                        </button>
                      )}
                      {canShowMoreHints && (
                        <button className="btn btn-secondary" onClick={handleShowHint}>
                          Подсказка
                        </button>
                      )}
                      <button className="btn btn-primary" onClick={handleShowAnswer}>
                        Показать ответ
                      </button>
                    </>
                  ) : (
                    <button className="btn btn-secondary" onClick={handleCloseQuestion}>
                      Закрыть
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
