import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Button, Container, Spinner, Card, CardBody, CardImg, CardTitle, CardText, Row, Col, CardFooter } from 'reactstrap';
import AppNavbar from './AppNavbar';
import '../App.css';
import { UserContext } from '../App';

const Home = () => {
  
  const [loading, setLoading] = useState(false);
  const { user, authenticated } = useContext(UserContext);
  


  
  const message = user ? (
    <h2 className="mb-4">Welcome, {user.name}!</h2>
  ) : (
    <p className="mb-4">Please log in to manage your portfolio.</p>
  );

  const buttons = authenticated ? (
    <>
      <Col lg="3" md="6" sm="12" className="mb-4">
        <Card className="h-100">
          <CardImg top width="100%" src="https://via.placeholder.com/300" alt="Manage Portfolios" />
          <CardBody>
            <CardTitle tag="h5">Manage Portfolios</CardTitle>
            <CardText>View and edit all created portfolios.</CardText>
          </CardBody>
          <CardFooter>
            <Link to="/portfolios" className="btn btn-primary btn-block">Manage</Link>
          </CardFooter>
        </Card>
      </Col>
      <Col lg="3" md="6" sm="12" className="mb-4">
        <Card className="h-100">
          <CardImg top width="100%" src="https://via.placeholder.com/300" alt="New Portfolio" />
          <CardBody>
            <CardTitle tag="h5">New Portfolio</CardTitle>
            <CardText>Create a portfolio using LLM generation.</CardText>
          </CardBody>
          <CardFooter>
            <Link to="/newportfolio" className="btn btn-primary btn-block">Create</Link>
          </CardFooter>
        </Card>
      </Col>
      <Col lg="3" md="6" sm="12" className="mb-4">
        <Card className="h-100">
          <CardImg top width="100%" src="https://via.placeholder.com/300" alt="Stock List" />
          <CardBody>
            <CardTitle tag="h5">Stock List</CardTitle>
            <CardText>
              View a list of all stocks, search through them, and sort by stock exchanges. Click on a stock to view information.
            </CardText>
          </CardBody>
          <CardFooter>
            <Link to="/stocks" className="btn btn-primary btn-block">View</Link>
          </CardFooter>
        </Card>
      </Col>
      <Col lg="3" md="6" sm="12" className="mb-4">
        <Card className="h-100">
          <CardImg top width="100%" src="https://via.placeholder.com/300" alt="Create Portfolio" />
          <CardBody>
            <CardTitle tag="h5">Create Portfolio</CardTitle>
            <CardText>
              Create a portfolio using LLM generation or by manually entering tickers, Modern Portfolio Theory can be applied to the chosen portfolio to determine portfolio allocation.
            </CardText>
          </CardBody>
          <CardFooter>
            <Link to="/createportfolio" className="btn btn-primary btn-block">Create</Link>
          </CardFooter>
        </Card>
      </Col>
      {/* <Col lg="12" className="text-center mt-4">
        <Button color="danger" onClick={logout}>Logout</Button>
      </Col> */}
    </>
  ) : (
    <p>You are not logged in.</p>
  );


  if (loading) {
    return (
      <div>
        <AppNavbar />
        <Container fluid className="text-center mt-5">
          <Spinner color="primary" />
        </Container>
      </div>
    );
  }

  else {
    console.log(authenticated)
  }

  return (
    <div>
      {/* <AppNavbar /> */}
      <Container fluid>
        {message}
        <Row className="justify-content-center">
          {buttons}
        </Row>
      </Container>
    </div>
  );
};

export default Home;
