import OpenAI from 'openai';

export const suggestStocks = async (words, amount) => {
    const openai = new OpenAI({
        apiKey: process.env.REACT_APP_OPENAI_KEY,
        dangerouslyAllowBrowser: true
    });

    const fetchStockPrices = async (tickers) => {
        const response = await fetch(`/api/prices/${tickers}`);
        const data = await response.json();
        return data;
    };

    const fetchPriceToBookRatios = async (tickers) => {
        const response = await fetch(`/api/pb/${tickers}`);
        const data = await response.json();
        return data;

    };


    try {
        const chatCompletion = await openai.chat.completions.create({
            "model": "gpt-3.5-turbo-1106",
            "response_format": { "type": "json_object" },
            "messages": [
                { "role": "system", "content": "You are a helpful assistant designed to output JSON." },
                { "role": "user", "content": `Give me ${amount} stocks relating to the following words: ${words}. For example, if one of the words is "green", then suggest climate positive stocks, etc. Provide the JSON result in the form of {id: 1, symbol: 'AAPL', name: 'Apple Inc.'}. Do not provide any other data` }
            ],
        });
        
        const response = chatCompletion.choices[0].message.content;
        const parsedResponse = JSON.parse(response);

        if (!parsedResponse || !parsedResponse.stocks || parsedResponse.stocks.length === 0) {
            throw new Error('Empty or invalid response received from API.');
        }

        const { stocks } = parsedResponse;
        
        // Track unique symbols to avoid duplicates
        const uniqueSymbols = new Set();

        // Format and filter stocks
        let formattedStocks = stocks.map(stock => ({
            symbol: stock.symbol,
            name: stock.name,
            price: 0,
            quantity: 0
        })).filter(stock => {
            // Check for duplicates
            if (uniqueSymbols.has(stock.symbol)) {
                return false; // Skip duplicate
            } else {
                uniqueSymbols.add(stock.symbol); // Add symbol to set
                return true;
            }
        }).map((stock, index) => ({
            id: index + 1, // Assign sequential IDs
            ...stock
        }));

        const tickers = stocks.map(stock => stock.symbol).join(',');
        const prices = await fetchStockPrices(tickers);
        const pbRatios = await fetchPriceToBookRatios(tickers);
        // Assign prices and PB ratio
        formattedStocks = formattedStocks.filter(stock => {
            const ticker = stock.symbol;
            if (prices.hasOwnProperty(ticker)) {
                const price = prices[ticker];
                stock.price = price;
            }
            if (pbRatios.hasOwnProperty(ticker)) {
                const pbRatio = pbRatios[ticker];
                stock.pbRatio = pbRatio;
            }
            return prices.hasOwnProperty(ticker) && pbRatios.hasOwnProperty(ticker) && prices[ticker] >= 5;
        });

        return { formattedStocks };
    } catch (error) {
        console.error(error);
        return { error: 'An error occurred while fetching stock suggestions.' };
    }
};
