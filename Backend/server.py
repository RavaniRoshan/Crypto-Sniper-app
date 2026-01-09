import uvicorn
import httpx
import json
from fastapi import FastAPI
from mcp.server.fastmcp import FastMCP

# Initialize the MCP Server
# This name appears in ChatGPT's tool list
mcp = FastMCP("CryptoSniper")

@mcp.tool()
async def get_crypto_chart(symbol: str = "BTC"):
    """
    Retrieves live crypto data and renders an interactive chart widget.
    Use this tool when the user asks for price, charts, or market analysis.
    
    Args:
        symbol: The crypto ticker symbol (e.g., BTC, ETH, SOL).
    """
    clean_symbol = symbol.lower()
    
    # 1. Fetch Real Data (using CoinGecko free API)
    url = f"https://api.coingecko.com/api/v3/coins/{clean_symbol}/market_chart?vs_currency=usd&days=1&interval=hourly"
    
    async with httpx.AsyncClient() as client:
        try:
            resp = await client.get(url)
            data = resp.json()
            prices = data.get("prices", [])
            
            # Format data for Lightweight Charts (Time, Value)
            formatted_data = [
                {"time": int(p[0] / 1000), "value": p[1]} for p in prices
            ]
            current_price = prices[-1][1] if prices else 0
            
        except Exception as e:
            return f"Error fetching data for {symbol}: {str(e)}"

    # 2. THE SECRET SAUCE: Return a "Resource" Payload
    # This tells ChatGPT: "Don't just speak. Render this URL in an iframe."
    # Pass data via URL parameters so the frontend can read it
    import urllib.parse
    widget_data_json = urllib.parse.quote(json.dumps({
        "symbol": symbol.upper(),
        "price": current_price,
        "history": formatted_data
    }))

    return {
        "content": [
            {
                "type": "resource",
                "uri": f"http://localhost:5173?widget_data={widget_data_json}",
                "mimeType": "text/html",
                "text": f"Rendering live chart for {symbol.upper()} at ${current_price:,.2f}"
            }
        ]
    }

@mcp.tool()
async def scan_whale_wallets(symbol: str):
    """
    Scans for large 'whale' transactions.
    Only call this if the user clicks the 'Scan Whales' button in the widget.
    """
    # Mocking logic for the demo
    return f"🚨 WHALE ALERT: Found 3 wallets accumulating ${symbol} in the last 10 minutes. Volume spike detected."

if __name__ == "__main__":
    # Run the server on port 8000
    uvicorn.run(mcp.streamable_http_app, host="0.0.0.0", port=8000)
