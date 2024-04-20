import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import numpy as np
import time
from datetime import datetime
import math
import requests
from bokeh.io import output_file, show
from bokeh.models import ColumnDataSource, CrosshairTool, HoverTool, NumeralTickFormatter
from bokeh.plotting import figure
from bokeh.layouts import column, row
from bokeh.transform import cumsum
from fastapi import Request
from pydantic import BaseModel
from typing import List



app = FastAPI()

origins = [
    "http://localhost:3000",
    "localhost:3000",
    "localhost"
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

api_key = os.environ["FMP_API_KEY"]
num_port = 5000






def getPriceData(tickers_arr):
    
    data_dict = dict()
    i = 0

    for stock in tickers_arr:

        try:
            response = requests.request("GET", url="https://financialmodelingprep.com/api/v3/historical-price-full/" + stock + "?apikey=" + api_key)

            data = response.json().get("historical")
            df = pd.DataFrame.from_dict(data)
            df = df.drop(columns=['open', 'high', 'low', 'adjClose', 'volume', 'unadjustedVolume', 'change', 'changePercent', 'vwap', 'label', 'changeOverTime'])
            df = df[::-1]

        except Exception as e:
            print(e)

        i += 1

        # The download limit is 10 requests per minute
        if i % 10 == 0:
            time.sleep(10)

        data_dict[stock] = df

    data_to_concat = []

    # PRE PROCESS DATA TO A FRIENDLY FORMAT
    for key in data_dict:
        data_dict[key] = data_dict[key].rename(columns={"close": key})
        data_to_concat.append(data_dict[key])

    price_data = pd.concat(data_to_concat, axis=1, join='inner')
    price_data = price_data.loc[:, ~price_data.columns.duplicated()].set_index('date')
    
    
    return price_data
    
    


@app.get("/mpt/")
async def quantitiesFromTickers(tickers: str, risk: int):
        

    tickers_arr = tickers.split(',')

    price_data = getPriceData(tickers_arr)
    
    log_ret = np.log(price_data / price_data.shift(1))

    cov_mat = log_ret.cov() * 252

    all_wts = np.zeros((num_port, len(price_data.columns)))
    port_returns = np.zeros((num_port))
    port_risk = np.ones((num_port))
    sharpe_ratio = np.zeros((num_port))


    np.random.seed(42)

    for i in range(num_port):

        # Portfolio weights
        wts = np.random.uniform(size=len(price_data.columns))
        wts = wts / np.sum(wts)
        all_wts[i, :] = wts

        # Portfolio Return
        port_ret = np.sum(log_ret.mean() * wts)
        port_ret = (port_ret + 1) ** 252 - 1
        port_returns[i] = port_ret

        

        # Portfolio Risk
        port_sd = np.sqrt(np.dot(wts.T, np.dot(cov_mat, wts)))
        port_risk[i] = port_sd

        # Portfolio Sharpe Ratio, assuming 0% Risk Free Rate
        sr = port_ret / port_sd
        sharpe_ratio[i] = sr


        
        # Max sharpe ratio (medium risk, risk = 2)
        if sr >= max(sharpe_ratio[0:-1]):
            max_sr_ret = port_ret
            max_sr_risk = port_sd
            max_sr_w = wts
            max_sr = sr

        # Max returns (highest risk, risk = 3)
        if port_ret >= max(port_returns[0:-1]):
            max_ret_ret = port_ret
            max_ret_risk = port_sd
            max_ret_w = wts
            
            
        # Min var (lowest risk, risk = 1)
        if port_sd <= min(port_risk[0:-1]):
            min_var_ret = port_ret
            min_var_risk = port_sd
            min_var_w = wts


    x = dict()
    if risk == 1:
        for i in range(len(tickers_arr)):
            x[tickers_arr[i]] = min_var_w[i]
            
    elif risk == 3:
        for i in range(len(tickers_arr)):
            x[tickers_arr[i]] = max_ret_w[i]
    
    else:
        for i in range(len(tickers_arr)):
            x[tickers_arr[i]] = max_sr_w[i]
            
    return x


@app.post("/historical")
async def historical(stock_quantities: List[dict]):
    print(stock_quantities)
    # Initialize an empty DataFrame to store historical portfolio value data
    historical_portfolio_value = pd.DataFrame()

    # Iterate over each stock in the input list
    for item in stock_quantities:
        ticker = item.get('ticker')
        quantity = item.get('quantity')

        # Fetch historical price data for the stock
        price_data = getPriceData([ticker])

        # Multiply the historical price data by the quantity to get the contribution of this stock to portfolio value
        stock_contribution = price_data * quantity

        # If it's the first stock, set the historical_portfolio_value DataFrame
        if historical_portfolio_value.empty:
            historical_portfolio_value = stock_contribution
        else:
            # Merge the contribution of this stock with the historical_portfolio_value DataFrame
            historical_portfolio_value = pd.merge(historical_portfolio_value, stock_contribution, how='outer', left_index=True, right_index=True)

    # Sum up the contributions of all stocks at each timestamp to get the total portfolio value over time
    total_portfolio_value = historical_portfolio_value.sum(axis=1)

    # Convert the total portfolio value to a dictionary for easy serialization
    portfolio_value_dict = total_portfolio_value.to_dict()

    print(portfolio_value_dict)
    
    return portfolio_value_dict

            
    







#CREDIT: https://github.com/r-poli/ModernPorfolioTheory/§