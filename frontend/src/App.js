import React, { useEffect, useState, createContext } from 'react';
import './App.css';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PortfolioEdit from './components/PortfolioEdit';
import PortfolioList from './components/PortfolioList';
import Home from './components/Home';
import NewPortfolio from './components/NewPortfolio';
import ViewStock from './components/ViewStock/ViewStock';
import StockList from './components/StockList';
import CreatePortfolio from './components/CreatePortfolio';
import { useCookies } from 'react-cookie';
import { Col, Button, Spinner } from 'reactstrap';
import AppNavbar from './components/AppNavbar';
import StockChart from './components/StockChart/StockChart';

export const UserContext = createContext();


const App = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const [user, setUser] = useState(undefined);
  const [loading, setLoading] = useState(false);
  const [cookies] = useCookies(['XSRF-TOKEN']);

  useEffect(() => {
    setLoading(true);
    fetch('api/user', { credentials: 'include' })
      .then(response => response.text())
      .then(body => {
        if (body === '') {
          setAuthenticated(false);
        } else {
          setUser(JSON.parse(body));
          setAuthenticated(true);
        }
        setLoading(false);
      });
  }, [setAuthenticated, setLoading, setUser]);

  const login = () => {
    let port = (window.location.port ? ':' + window.location.port : '');
    if (port === ':3000') {
      port = ':8080';
    }
    window.location.href = `//${window.location.hostname}${port}/api/private`;
  };

  const logout = () => {
    fetch('http://localhost:8080/logout', { // Adjust the URL to match your backend's logout endpoint
      method: 'POST', credentials: 'include',
      headers: { 'X-XSRF-TOKEN': cookies['XSRF-TOKEN'] }
    })
      .then(res => res.json())
      .then(response => {
        if (response.success) {
          setAuthenticated(false);
          window.location.href = `${response.logoutUrl}?id_token_hint=${response.idToken}`
            + `&post_logout_redirect_uri=${window.location.origin}`;
        } else {
          console.error('Logout failed:', response.error);
        }
      })
      .catch(error => {
        console.error('Error during logout:', error);
      });
  };

  return (
    <UserContext.Provider value={{ user, authenticated, logout }}>
      <Router>
        <AppNavbar />
        <br/>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/portfolios' element={<PortfolioList />} />
          <Route path='/portfolios/:id' element={<PortfolioEdit />} />
          <Route path='/newportfolio' element={<NewPortfolio />} />
          <Route path='/stock/:ticker' element={<ViewStock />} />
          <Route path='/stocks' element={<StockList />} />
          <Route path='/createportfolio' element={<CreatePortfolio />} />
          <Route path='/chart' element={<StockChart />} />
        </Routes>
        {loading && (
          <Col lg="12" className="text-center">
            <Spinner color="primary" />
          </Col>
        )}
        {!authenticated && !loading && (
          <Col lg="12" className="text-center">
            <h4> You are not logged in.</h4>
            <Button color="primary" onClick={login}>Login</Button>
          </Col>
        )}
      </Router>
    </UserContext.Provider>
  );
}

export default App;
