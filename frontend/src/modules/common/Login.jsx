import { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Badge } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, getHomeRouteForRole } from '../../context/AuthContext';
import { showSuccess, showError } from './Toast';

const Login = () => {
  const { login, isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      navigate(getHomeRouteForRole(user.type), { replace: true });
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      showError('Email and password are required');
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login(email.trim(), password);
      showSuccess(`Welcome back, ${loggedInUser.name}!`);
      navigate(getHomeRouteForRole(loggedInUser.type), { replace: true });
    } catch (err) {
      showError(err.response?.data?.message || 'Login failed');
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
          <Col xs={12} sm={10} md={7} lg={5} xl={4}>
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
                  <h2 className="fw-bold mb-1">Welcome Back</h2>
                  <p className="text-secondary small mb-0">
                    Sign in to explore homes, manage listings, or track bookings
                  </p>
                </div>

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3" controlId="login-email">
                    <Form.Label className="small fw-semibold text-light">Email Address</Form.Label>
                    <Form.Control
                      type="email"
                      className="re-glass-input"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-3" controlId="login-password">
                    <Form.Label className="small fw-semibold text-light">Password</Form.Label>
                    <Form.Control
                      type="password"
                      className="re-glass-input"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </Form.Group>

                  <div className="d-flex justify-content-end mb-4">
                    <Link to="/forgot-password" className="small text-info text-decoration-none">
                      Forgot password?
                    </Link>
                  </div>

                  <Button
                    type="submit"
                    className="w-100 re-glass-btn"
                    disabled={submitting}
                  >
                    {submitting ? 'Signing in...' : 'Sign In'}
                  </Button>
                </Form>

                <p className="text-center text-secondary small mt-4 mb-0">
                  Don&apos;t have an account?{' '}
                  <Link to="/register" className="text-info fw-semibold text-decoration-none">
                    Create one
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

export default Login;
