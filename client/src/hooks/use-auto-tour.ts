import { useState, useEffect } from 'react';

export function useAutoTour() {
  const [shouldShowTour, setShouldShowTour] = useState(false);

  useEffect(() => {
    // Check if tour has been completed before
    const tourCompleted = localStorage.getItem("adminTourCompleted");
    
    // Show tour for first-time users after a short delay
    if (!tourCompleted) {
      const timer = setTimeout(() => {
        setShouldShowTour(true);
      }, 2000); // 2 second delay to let the page load

      return () => clearTimeout(timer);
    }
  }, []);

  const completeTour = () => {
    setShouldShowTour(false);
    localStorage.setItem("adminTourCompleted", "true");
  };

  const skipTour = () => {
    setShouldShowTour(false);
    localStorage.setItem("adminTourCompleted", "true");
  };

  return {
    shouldShowTour,
    completeTour,
    skipTour,
  };
}