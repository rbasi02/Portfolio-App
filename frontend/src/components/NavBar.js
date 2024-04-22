import React, { useState, useContext } from 'react';
import { Collapse, Nav, Navbar, NavbarBrand, NavbarToggler, NavItem, NavLink } from 'reactstrap';
import { Link } from 'react-router-dom';
import { UserContext } from '../App';





const NavBar = () => {

  const [isOpen, setIsOpen] = useState(false);
  const { logout } = useContext(UserContext);


  return (
    <Navbar
      color="dark"
      dark expand="md">
      <NavbarBrand tag={Link} to="/">Portfolio Management Application</NavbarBrand>
      <NavbarToggler onClick={() => { setIsOpen(!isOpen) }} />
      <Collapse isOpen={isOpen} navbar>
        <Nav className="justify-content-end" style={{ width: "100%" }} navbar>
          <NavItem>
            <NavLink tag={Link} to="/">Home</NavLink>
          </NavItem>
          <NavItem>
            <NavLink onClick={logout}>Logout</NavLink>
          </NavItem>
          <NavItem>
            <NavLink href="https://campus.cs.le.ac.uk/gitlab/ug_project/23-24/rb557">GitLab</NavLink>
          </NavItem>
        </Nav>
      </Collapse>
    </Navbar>
  );
};

export default NavBar;