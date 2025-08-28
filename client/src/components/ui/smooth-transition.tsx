import { ReactNode, useEffect, useState } from "react";

interface SmoothTransitionProps {
  children: ReactNode;
  delay?: number;
}

export function SmoothTransition({ children, delay = 0 }: SmoothTransitionProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delay);
    return () => clearTimeout(timer);
  }, [delay]);

  return (
    <div 
      className={`transition-all duration-500 transform ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
      }`}
    >
      {children}
    </div>
  );
}