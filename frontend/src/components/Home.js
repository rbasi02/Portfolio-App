import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Container, Spinner, Card, CardBody, CardImg, CardTitle, CardText, Row, Col, CardFooter } from 'reactstrap';
import { useCookies } from 'react-cookie';
import AppNavbar from './AppNavbar';
import '../App.css';

const Home = () => {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(undefined);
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
    fetch('/api/logout', {
      method: 'POST', credentials: 'include',
      headers: { 'X-XSRF-TOKEN': cookies['XSRF-TOKEN'] }
    })
      .then(res => res.json())
      .then(response => {
        window.location.href = `${response.logoutUrl}?id_token_hint=${response.idToken}`
          + `&post_logout_redirect_uri=${window.location.origin}`;
      });
  };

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
      <Col lg="12" className="text-center mt-4">
        <Button color="danger" onClick={logout}>Logout</Button>
      </Col>
    </>
  ) : (
    <Col lg="12" className="text-center">
      <Button color="primary" onClick={login}>Login</Button>
    </Col>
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

  return (
    <div>
      <AppNavbar />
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
