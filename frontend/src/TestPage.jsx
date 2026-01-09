import React, { useEffect } from 'react';
import App from './App.jsx';

// Test component that injects sample data
function TestPage() {
  useEffect(() => {
    // Inject sample data for testing
    const sampleData = {
      symbol: "BTC",
      price: 43250.75,
      history: [
        { time: Date.now() / 1000 - 3600 * 24, value: 42500 },
        { time: Date.now() / 1000 - 3600 * 23, value: 42800 },
        { time: Date.now() / 1000 - 3600 * 22, value: 43100 },
        { time: Date.now() / 1000 - 3600 * 21, value: 42900 },
        { time: Date.now() / 1000 - 3600 * 20, value: 43200 },
        { time: Date.now() / 1000 - 3600 * 19, value: 43500 },
        { time: Date.now() / 1000 - 3600 * 18, value: 43300 },
        { time: Date.now() / 1000 - 3600 * 17, value: 43100 },
        { time: Date.now() / 1000 - 3600 * 16, value: 42900 },
        { time: Date.now() / 1000 - 3600 * 15, value: 43250 },
      ]
    };

    // Simulate URL parameter injection
    const url = new URL(window.location);
    url.searchParams.set('widget_data', JSON.stringify(sampleData));
    window.history.replaceState({}, '', url);

    // Also set global variable for testing
    window.widget_data = sampleData;
  }, []);

  return <App />;
}

export default TestPage;
