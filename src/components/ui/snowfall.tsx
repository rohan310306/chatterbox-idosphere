import { useEffect, useState } from 'react';

export const Snowfall = () => {
  const [snowflakes, setSnowflakes] = useState<Array<{ id: number; left: number; animationDuration: number }>>([]);

  useEffect(() => {
    const createSnowflake = () => {
      const id = Date.now();
      const left = Math.random() * 100;
      const animationDuration = 5 + Math.random() * 10;
      
      setSnowflakes(prev => [...prev, { id, left, animationDuration }]);
      
      setTimeout(() => {
        setSnowflakes(prev => prev.filter(flake => flake.id !== id));
      }, animationDuration * 1000);
    };

    const interval = setInterval(createSnowflake, 500);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {snowflakes.map(({ id, left, animationDuration }) => (
        <div
          key={id}
          className="absolute top-0 text-blue-100 opacity-70 text-2xl"
          style={{
            left: `${left}%`,
            animation: `fall ${animationDuration}s linear`,
          }}
        >
          ❄
        </div>
      ))}
    </div>
  );
};