import React, { useState, useContext } from 'react';
import { Collapse, Nav, Navbar, NavbarBrand, NavbarToggler, NavItem, NavLink } from 'reactstrap';
import { Link } from 'react-router-dom';
import { useCookies } from 'react-cookie';
import { Button, ButtonGroup } from 'reactstrap';
import { UserContext } from '../App';





const AppNavbar = () => {

  const [isOpen, setIsOpen] = useState(false);
  const [cookies] = useCookies(['XSRF-TOKEN']);
  const { user, authenticated, logout } = useContext(UserContext);


  return (
    <Navbar color="dark" dark expand="md">
      <NavbarBrand tag={Link} to="/">Home</NavbarBrand>
      <NavbarToggler onClick={() => { setIsOpen(!isOpen) }} />
      <Collapse isOpen={isOpen} navbar>
        <Nav className="justify-content-end" style={{ width: "100%" }} navbar>
          <NavItem>
            <NavLink onClick={logout}>Logout</NavLink>
          </NavItem>
          <NavItem>
            <NavLink href="https://campus.cs.le.ac.uk/gitlab/rb557/project">GitLab</NavLink>
          </NavItem>
        </Nav>
      </Collapse>
    </Navbar>
  );
};

export default AppNavbar;