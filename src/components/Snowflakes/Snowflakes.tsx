import { useMemo } from 'react';

interface SnowflakeData {
  left: string;
  animationDuration: string;
  animationDelay: string;
  opacity: number;
  fontSize: string;
  char: string;
}

// Пиксельные символы снежинок
const SNOWFLAKE_CHARS = ['*', '+', '×', '✦', '•', '❄'];

export function Snowflakes() {
  const snowflakes = useMemo(() => {
    const flakes: SnowflakeData[] = [];
    
    for (let i = 0; i < 60; i++) {
      const size = 8 + Math.floor(Math.random() * 12);
      flakes.push({
        left: `${Math.random() * 100}%`,
        animationDuration: `${10 + Math.random() * 15}s`,
        animationDelay: `${-Math.random() * 25}s`,
        opacity: 0.4 + Math.random() * 0.5,
        fontSize: `${size}px`,
        char: SNOWFLAKE_CHARS[Math.floor(Math.random() * SNOWFLAKE_CHARS.length)],
      });
    }
    
    return flakes;
  }, []);

  return (
    <div className="snowflakes">
      {snowflakes.map((flake, i) => (
        <div
          key={i}
          className="snowflake"
          style={{
            left: flake.left,
            animationDuration: flake.animationDuration,
            animationDelay: flake.animationDelay,
            opacity: flake.opacity,
            fontSize: flake.fontSize,
          }}
        >
          {flake.char}
        </div>
      ))}
    </div>
  );
}
