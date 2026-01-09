import React, { useEffect, useRef, useState } from 'react';
import { createChart } from 'lightweight-charts';
import { TrendingUp, AlertTriangle } from 'lucide-react';

function App() {
  const chartContainerRef = useRef(null);
  const chartRef = useRef(null);
  const [widgetData, setWidgetData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for widget data from MCP (this would be injected by the MCP client)
    const checkForData = () => {
      // Try different possible locations for the data
      let data = window.openai?.widget_data ||
                 window.widget_data ||
                 window.mcp_data;

      // Also check URL parameters (common way MCP injects data)
      if (!data) {
        const urlParams = new URLSearchParams(window.location.search);
        const widgetDataParam = urlParams.get('widget_data');
        if (widgetDataParam) {
          try {
            data = JSON.parse(decodeURIComponent(widgetDataParam));
          } catch (e) {
            console.warn('Failed to parse widget_data from URL:', e);
          }
        }
      }

      if (data) {
        setWidgetData(data);
        setLoading(false);
        return true;
      }
      return false;
    };

    // Listen for postMessage events (another common way MCP communicates)
    const handleMessage = (event) => {
      if (event.data && event.data.widget_data) {
        setWidgetData(event.data.widget_data);
        setLoading(false);
      }
    };

    window.addEventListener('message', handleMessage);

    // Check immediately
    if (!checkForData()) {
      // Check periodically for data (in case it's loaded asynchronously)
      const interval = setInterval(() => {
        if (checkForData()) {
          clearInterval(interval);
        }
      }, 100);

      // Stop checking after 10 seconds
      setTimeout(() => {
        clearInterval(interval);
        setLoading(false);
      }, 10000);
    }

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  useEffect(() => {
    if (!widgetData || !chartContainerRef.current) return;

    // Create chart
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { color: '#ffffff' },
        textColor: '#333',
      },
      grid: {
        vertLines: { color: '#e1e1e1' },
        horzLines: { color: '#e1e1e1' },
      },
      width: chartContainerRef.current.clientWidth,
      height: 400,
    });

    // Create candlestick series
    const candlestickSeries = chart.addCandlestickSeries({
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    });

    // Convert data to candlestick format
    // For simplicity, we'll create candles from the price history
    const candles = widgetData.history.map((point, index) => {
      const nextPoint = widgetData.history[index + 1];
      const close = nextPoint ? nextPoint.value : point.value;
      const open = point.value;
      const high = Math.max(open, close);
      const low = Math.min(open, close);

      return {
        time: point.time,
        open,
        high,
        low,
        close,
      };
    });

    candlestickSeries.setData(candles);

    // Fit content
    chart.timeScale().fitContent();

    chartRef.current = chart;

    // Handle resize
    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({
          width: chartContainerRef.current.clientWidth,
        });
      }
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [widgetData]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading chart data...</p>
        </div>
      </div>
    );
  }

  if (!widgetData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-800 mb-2">No Data Available</h2>
          <p className="text-gray-600">Unable to load chart data. Please try again.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-800 flex items-center">
                <TrendingUp className="h-8 w-8 text-green-500 mr-3" />
                {widgetData.symbol} Price Chart
              </h1>
              <p className="text-gray-600 mt-1">
                Current Price: <span className="font-semibold text-green-600">
                  ${widgetData.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-4">
            <div ref={chartContainerRef} className="w-full" />
          </div>

          <div className="mt-4 flex justify-center">
            <button
              onClick={() => {
                // This would trigger the whale scanning tool
                if (window.parent && window.parent.postMessage) {
                  window.parent.postMessage({
                    type: 'mcp_tool_call',
                    tool: 'scan_whale_wallets',
                    args: { symbol: widgetData.symbol }
                  }, '*');
                }
              }}
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-6 rounded-lg transition-colors duration-200 flex items-center"
            >
              <AlertTriangle className="h-5 w-5 mr-2" />
              Scan Whale Wallets
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
