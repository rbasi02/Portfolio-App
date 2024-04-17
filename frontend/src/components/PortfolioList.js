import React, { useEffect, useState } from 'react';
import { Button, ButtonGroup, Container, Label, Table, Spinner } from 'reactstrap';
import AppNavbar from './AppNavbar';
import { Link } from 'react-router-dom';
import { useCookies } from 'react-cookie';


const PortfolioList = () => {

  const [portfolios, setPortfolios] = useState([]);
  const [loading, setLoading] = useState(false);
  const [cookies] = useCookies(['XSRF-TOKEN']);

  useEffect(() => {
    setLoading(true);

    fetch('api/portfolios')
      .then(response => response.json())
      .then(data => {
        console.log(data);
        setPortfolios(data);
        setLoading(false);
      })
  }, []);

  const remove = async (id) => {
    await fetch(`/api/portfolio/${id}`, {
      method: 'DELETE',
      headers: {
        'X-XSRF-TOKEN': cookies['XSRF-TOKEN'],
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      credentials: 'include'
    }).then(() => {
      let updatedPortfolios = [...portfolios].filter(i => i.id !== id);
      setPortfolios(updatedPortfolios);
    });
  }

  if (loading) {
    return (
      <div>
        <Container fluid>
          <div className="float-end">
            <Button color="success" tag={Link} to="/portfolios/new">Add Portfolio</Button>
          </div>
          <h3>Portfolios</h3>
          <Spinner>Loading...</Spinner>
        </Container>
      </div>
    );
  }

  const portfolioList = portfolios.map(portfolio => {
    return <tr key={portfolio.id}>
      <td style={{ whiteSpace: 'nowrap' }}>{portfolio.name}</td>
      <td style={{ whiteSpace: 'nowrap' }}>${portfolio.value.toFixed(2)}</td>
      <td style={{ whiteSpace: 'nowrap' }}>
        {Object.keys(portfolio.stockMap).map((stockSymbol, index) => (
          <span key={index}>{stockSymbol}{index < Object.keys(portfolio.stockMap).length - 1 ? ', ' : ''}</span>
        ))}
        <br />
      </td>
      <td>
        <ButtonGroup>
          <Button size="sm" color="primary" tag={Link} to={"/portfolios/" + portfolio.id}>Edit</Button>
          <Button size="sm" color="danger" onClick={() => remove(portfolio.id)}>Delete</Button>
        </ButtonGroup>
      </td>
    </tr>
  });

  return (
    <div>
      <Container fluid>
        <div className="float-end">
          <Button color="success" tag={Link} to="/portfolios/new">Add Portfolio</Button>
        </div>
        <h3>Portfolios</h3>
        <Table className="mt-4">
          <thead>
            <tr>
              <th>Name</th>
              <th>Value</th>
              <th>Stocks</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {portfolioList}
          </tbody>
        </Table>
      </Container>
    </div>
  );
};

export default PortfolioList;