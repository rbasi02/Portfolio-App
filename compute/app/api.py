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



app = FastAPI()

origins = [
    "http://localhost:3000",
    "localhost:3000"
]


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

def plot_portfolio_composition(ticks, weights, plot_name):

    x = dict()
    for i in range(len(ticks)):
        x[ticks[i]] = weights[i]

    color_list = [ "olive", "yellowgreen", "lime", "chartreuse", "springgreen", "lightgreen", "darkseagreen",
                "seagreen", "green", "darkgreen"]

    plot_data = pd.Series(x).reset_index(name='value').rename(columns={'index': 'stock'})
    plot_data['angle'] = plot_data['value'] / plot_data['value'].sum() * 2 * math.pi
    plot_data['color'] = color_list[0:len(weights)]
    p = figure(plot_height=250, plot_width=250, title=plot_name, toolbar_location=None,
                    tools="hover", tooltips="@stock: @value{%0.1f}", x_range=(-0.5, 1.0))
    p.wedge(x=0, y=1, radius=0.4, start_angle=cumsum('angle', include_zero=True), end_angle=cumsum('angle'),
                line_color="white", color='color', source=plot_data)
    p.axis.axis_label = None
    p.axis.visible = False
    p.grid.grid_line_color = None
    p.outline_line_color = None

    return p
    


@app.get("/mpt/")
async def main(tickers: str, risk: int):
    

    num_port = 5000
    api_key = os.environ["FMP_API_KEY"]

    tickers_arr = tickers.split(',')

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


        # Save portfolios of interest (min var, max return and max SR)
        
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


        

    

    ## PLOTS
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
            
    
#     ## PLOTS

#     # Modern Portfolio Theory: the efficient frontier
#     p = figure(plot_height=700, plot_width=770, title="Efficient frontier. Simulations: " + str(num_port),
#             tools='box_zoom,wheel_zoom,reset', toolbar_location='above')
#     p.add_tools(CrosshairTool(line_alpha=1, line_color='lightgray', line_width=1))
#     p.add_tools(HoverTool(tooltips=None))
#     source = ColumnDataSource(data=dict(risk=port_risk, profit=port_returns))
#     p.circle(x='risk', y='profit', source=source, line_alpha=0, hover_color='navy', alpha=0.4, hover_alpha=1, size=8)
#     p.circle(min_var_risk, min_var_ret, color='tomato', legend='Portfolio with minimum variance', size=10)
#     p.circle(max_sr_risk, max_sr_ret, color='orangered', legend='Portfolio with max Sharpe ratio', size=12)
#     p.circle(max_ret_risk, max_ret_ret, color='firebrick', legend='Portfolio with max return', size=9)
#     p.legend.location = "top_left"
#     p.xaxis.axis_label = 'Volatility, or risk (standard deviation)'
#     p.yaxis.axis_label = 'Annual return'
#     p.xaxis[0].formatter = NumeralTickFormatter(format="0.0%")
#     p.yaxis[0].formatter = NumeralTickFormatter(format="0.0%")

#     # Portfolio composition. Min variance, max SR, max return
    

#     p_minvar = plot_portfolio_composition(tickers_arr, min_var_w, "Portfolio with minimum variance")
#     p_maxsr = plot_portfolio_composition(tickers_arr, max_sr_w, "Portfolio with max Sharpe ratio")
#     p_maxret = plot_portfolio_composition(tickers_arr, max_ret_w, "Portfolio with max return")


#     # Stock prices over time
#     color_list = ["olive", "yellowgreen", "lime", "chartreuse", "springgreen", "lightgreen", "darkseagreen",
#                 "seagreen", "green", "darkgreen"]

#     p_time = figure(plot_height=450, plot_width=675, toolbar_location=None, tools="",
#                     title='Time series of stock prices in time.')

#     i = 0
#     val_min_var = 0
#     val_max_shr = 0
#     val_max_ret = 0

#     for tick in tickers_arr:
#         p_time.line(range(0, len(price_data[tick])), list(price_data[tick]/(price_data[tick][0])),
#                     color=color_list[i], line_width=1, legend=tickers_arr[i]) 

#         val_max_shr += price_data[tick] / (price_data[tick][0]) * max_sr_w[i]

#         i += 1

#     p_time.line(range(0, len(price_data[tickers_arr[0]])), list(val_max_shr), legend="Portfolio with min SR",
#                 color='orangered', line_width=2.5)

#     p_time.legend.location = "top_left"
#     p_time.yaxis[0].formatter = NumeralTickFormatter(format="0.0%")
#     p_time.xaxis.axis_label = 'Trading day'
#     p_time.yaxis.axis_label = 'Return'

#     # Create dashboard and open new window to show results
#     layout = row([p, column([p_time, row([p_minvar, p_maxsr, p_maxret])])])
#    # show(layout)


    return x



#CREDIT: https://github.com/r-poli/ModernPorfolioTheory/§