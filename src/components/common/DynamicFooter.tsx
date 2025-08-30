import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';

interface Quote {
  text: string;
  author: string | null;
}

const DynamicFooter: React.FC = () => {
  const [quote, setQuote] = useState<Quote>({
    text: "Stay consistent with your spaced repetition schedule and track your progress.",
    author: "Study Smart, Not Hard"
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(false);

  // Fallback quotes if API fails
  const fallbackQuotes = useMemo(() => [
    {
      text: "Stay consistent with your spaced repetition schedule and track your progress.",
      author: "Study Smart, Not Hard"
    },
    {
      text: "Success is the sum of small efforts repeated day in and day out.",
      author: "Robert Collier"
    },
    {
      text: "The expert in anything was once a beginner.",
      author: "Helen Hayes"
    },
    {
      text: "Education is the most powerful weapon which you can use to change the world.",
      author: "Nelson Mandela"
    },
    {
      text: "Learning never exhausts the mind.",
      author: "Leonardo da Vinci"
    }
  ], []);

  // Fetch a single random quote on page load only
  const fetchQuote = useCallback(async () => {
    setIsLoading(true);
    setError(false);

    try {
      const response = await fetch('https://thequoteshub.com/api/tags/study');
      
      if (!response.ok) {
        throw new Error('Failed to fetch quotes');
      }

      const data = await response.json();
      const quotes = data.quotes;
      
      if (!quotes || quotes.length === 0) {
        throw new Error('No quotes found');
      }

      // Filter for shorter quotes that fit better in the UI
      const shortQuotes = quotes.filter((q: any) => q.text.length <= 150);
      const quotesToUse = shortQuotes.length > 0 ? shortQuotes : quotes;

      // Select one random quote for this session
      const randomIndex = Math.floor(Math.random() * quotesToUse.length);
      const selectedQuote = quotesToUse[randomIndex];

      setQuote({
        text: selectedQuote.text,
        author: selectedQuote.author || "Unknown"
      });

    } catch (err) {
      console.error('Error fetching quote:', err);
      setError(true);
      
      // Use fallback quote
      const randomIndex = Math.floor(Math.random() * fallbackQuotes.length);
      setQuote(fallbackQuotes[randomIndex]);
    } finally {
      setIsLoading(false);
    }
  }, [fallbackQuotes]);

  // Fetch quote once on component mount
  useEffect(() => {
    fetchQuote();
  }, [fetchQuote]);

  return (
    <div className="absolute bottom-6 left-6 right-6">
      <motion.div 
        className="bg-primary-100 p-4 rounded-lg border border-primary-200/60"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div>
          <p className="text-sm text-primary-800 font-medium mb-2">
            {quote.author}
          </p>
          <p className="text-xs text-primary-700 leading-relaxed">
            {quote.text}
          </p>
        </div>
        
        {error && (
          <div className="mt-2 text-xs text-primary-600/80">
            ✨ Offline mode - Using curated study quotes
          </div>
        )}
        {isLoading && (
          <div className="mt-2 text-xs text-primary-600/70">
            📚 Loading fresh study quote...
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default DynamicFooter;