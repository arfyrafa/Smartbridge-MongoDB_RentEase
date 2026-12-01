import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, getHomeRouteForRole } from '../../context/AuthContext';
import { showSuccess, showError } from './Toast';

const Register = () => {
  const { register, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    type: 'renter',
    phone: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getHomeRouteForRole(user.type), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) {
      showError('Password must be at least 8 characters long');
      return;
    }

    setSubmitting(true);
    try {
      const { user: newUser, message } = await register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        type: form.type,
        phone: form.phone.trim(),
      });
      showSuccess(message || 'Account created!');
      navigate(getHomeRouteForRole(newUser.type), { replace: true });
    } catch (err) {
      showError(err.response?.data?.message || 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="re-auth-bg">
      <div className="re-auth-orb re-auth-orb--cyan" />
      <div className="re-auth-orb re-auth-orb--indigo" />

      <Container>
        <Row className="justify-content-center">
          <Col xs={12} sm={10} md={7} lg={5}>
            <Card className="re-glass-card p-3 p-sm-4">
              <Card.Body>
                <div className="text-center mb-4">
                  <Badge
                    bg="info"
                    text="dark"
                    className="px-3 py-2 rounded-pill text-uppercase fw-semibold mb-3"
                  >
                    RentEase · HouseHunt
                  </Badge>
                  <h2 className="fw-bold mb-1">Create Account</h2>
                  <p className="text-secondary small mb-0">
                    Join RentEase as a Renter or Property Owner
                  </p>
                </div>

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3" controlId="reg-name">
                    <Form.Label className="small fw-semibold text-light">Full Name</Form.Label>
                    <Form.Control
                      name="name"
                      type="text"
                      className="re-glass-input"
                      placeholder="John Doe"
                      value={form.name}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3" controlId="reg-email">
                    <Form.Label className="small fw-semibold text-light">Email Address</Form.Label>
                    <Form.Control
                      name="email"
                      type="email"
                      className="re-glass-input"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3" controlId="reg-password">
                    <Form.Label className="small fw-semibold text-light">
                      Password (min. 8 characters)
                    </Form.Label>
                    <Form.Control
                      name="password"
                      type="password"
                      className="re-glass-input"
                      minLength={8}
                      placeholder="At least 8 characters"
                      value={form.password}
                      onChange={handleChange}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3" controlId="reg-phone">
                    <Form.Label className="small fw-semibold text-light">
                      Phone Number (optional)
                    </Form.Label>
                    <Form.Control
                      name="phone"
                      type="text"
                      className="re-glass-input"
                      placeholder="+62 812 3456 7890"
                      value={form.phone}
                      onChange={handleChange}
                    />
                  </Form.Group>

                  <Form.Group className="mb-4" controlId="reg-type">
                    <Form.Label className="small fw-semibold text-light">Account Role</Form.Label>
                    <Form.Select
                      name="type"
                      className="re-glass-input"
                      value={form.type}
                      onChange={handleChange}
                    >
                      <option value="renter">Renter (Looking to rent/buy)</option>
                      <option value="owner">Owner (Listing properties)</option>
                    </Form.Select>
                    {form.type === 'owner' && (
                      <Form.Text className="text-warning d-block mt-1">
                        Note: Owner accounts require Admin approval before adding properties.
                      </Form.Text>
                    )}
                  </Form.Group>

                  <Button
                    type="submit"
                    className="w-100 re-glass-btn"
                    disabled={submitting}
                  >
                    {submitting ? 'Creating account...' : 'Create Account'}
                  </Button>
                </Form>

                <p className="text-center text-secondary small mt-4 mb-0">
                  Already have an account?{' '}
                  <Link to="/login" className="text-info fw-semibold text-decoration-none">
                    Sign in
                  </Link>
                </p>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Register;
