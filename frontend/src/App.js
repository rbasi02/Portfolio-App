import React from 'react';
import './App.css';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PortfolioEdit from './components/PortfolioEdit';
import PortfolioList from './components/PortfolioList';
import Home from './components/Home';
import NewPortfolio from './components/NewPortfolio';
import ViewStock from './components/ViewStock/ViewStock';
import StockList from './components/StockList';
import CreatePortfolio from './components/CreatePortfolio';

const App = () => {
  return (
    <Router>
      <Routes>
        <Route exact path="/" element={<Home/>}/>
        <Route path='/portfolios' exact={true} element={<PortfolioList/>}/>
        <Route path='/portfolios/:id' element={<PortfolioEdit/>}/>
        <Route path='/newportfolio' element={<NewPortfolio/>}/>
        <Route path='/stock/:ticker' element={<ViewStock/>}/>
        <Route path='/stocks' element={<StockList/>}/>
        <Route path='/createportfolio' element={<CreatePortfolio/>}/>
      </Routes>
    </Router>
  )
}

export default App;