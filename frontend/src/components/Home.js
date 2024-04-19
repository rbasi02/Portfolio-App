import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Button, Container, Spinner, Card, CardBody, CardImg, CardTitle, CardText, Row, Col, CardFooter } from 'reactstrap';
import AppNavbar from './NavBar';
import '../App.css';
import { UserContext } from '../App';

const Home = () => {
  
  const [loading, setLoading] = useState(false);
  const { user, authenticated } = useContext(UserContext);
  


  
  const message = user && (
    <h2 className="mb-4">Welcome, {user.name}!</h2>
  );

  const buttons = authenticated && (
    <div className='px-5 mx-5'>
      {/* First row */}
      <div className="row">
        <div className="col-lg-6 mt-3">
          <Card className="h-100">
            {/* <CardImg top width="100%" src="https://via.placeholder.com/300" alt="Manage Portfolios" /> */}
            <CardBody>
              <CardTitle tag="h5">Manage Portfolios</CardTitle>
              <CardText>View and edit all created portfolios.</CardText>
            </CardBody>
            <CardFooter>
              <Link to="/portfolios" className="p-3 w-100 btn btn-primary btn-block">Manage</Link>
            </CardFooter>
          </Card>
        </div>
        <div className="col-lg-6 mt-3">
          <Card className="h-100">
            {/* <CardImg top width="100%" src="https://via.placeholder.com/300" alt="New Portfolio" /> */}
            <CardBody>
              <CardTitle tag="h5">View Portfolio</CardTitle>
              <CardText>Choose a portfolio to view, see its stock allocation and how it is performing</CardText>
            </CardBody>
            <CardFooter>
              <Link to="/view" className="p-3 w-100 btn btn-primary btn-block">Choose</Link>
            </CardFooter>
          </Card>
        </div>
      </div>
      {/* Second row */}
      <div className="row mt-3">
        <div className="col-lg-6 mt-3">
          <Card className="h-100">
            {/* <CardImg top width="100%" src="https://via.placeholder.com/300" alt="Stock List" /> */}
            <CardBody>
              <CardTitle tag="h5">Stock Search</CardTitle>
              <CardText>
                Search through all stocks, and sort by stock exchanges.
              </CardText>
            </CardBody>
            <CardFooter>
              <Link to="/search" className="p-3 w-100 btn btn-primary btn-block">View</Link>
            </CardFooter>
          </Card>
        </div>
        <div className="col-lg-6 mt-3">
          <Card className="h-100">
            {/* <CardImg top width="100%" src="https://via.placeholder.com/300" alt="Create Portfolio" /> */}
            <CardBody>
              <CardTitle tag="h5">Create Portfolio</CardTitle>
              <CardText>
                Create a portfolio using LLM generation or by manually entering tickers, Modern Portfolio Theory can be applied to the chosen portfolio to determine portfolio allocation.
              </CardText>
            </CardBody>
            <CardFooter>
              <Link to="/createportfolio" className="p-3 w-100 btn btn-primary btn-block">Create</Link>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
  
  


  if (loading) {
    return (
      <div>
        <Container fluid className="text-center mt-5">
          <Spinner color="primary" />
        </Container>
      </div>
    );
  }


  return (
    <div>
      <Container fluid className='text-center'>
        {message}
        <Row className="justify-content-center">
          {buttons}
        </Row>
      </Container>
    </div>
  );
};

export default Home;