import { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Badge } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { showSuccess, showError } from './Toast';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [devResetToken, setDevResetToken] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setDevResetToken('');
    try {
      const res = await api.post('/user/forgot-password', { email: email.trim() });
      showSuccess(res.data.message);
      if (res.data.data?.resetToken) {
        setDevResetToken(res.data.data.resetToken);
      }
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to request password reset');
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
                    Account Recovery
                  </Badge>
                  <h2 className="fw-bold mb-1">Forgot Password</h2>
                  <p className="text-secondary small mb-0">
                    Enter your registered email to generate a reset link
                  </p>
                </div>

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-4" controlId="forgot-email">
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

                  <Button
                    type="submit"
                    className="w-100 re-glass-btn"
                    disabled={submitting}
                  >
                    {submitting ? 'Generating...' : 'Send Reset Link'}
                  </Button>
                </Form>

                {devResetToken && (
                  <Alert variant="info" className="mt-3 small mb-0">
                    Dev mode reset link:{' '}
                    <Link to={`/reset-password/${devResetToken}`} className="fw-semibold">
                      Reset Password Now
                    </Link>
                  </Alert>
                )}

                <p className="text-center text-secondary small mt-4 mb-0">
                  Remembered your password?{' '}
                  <Link to="/login" className="text-info fw-semibold text-decoration-none">
                    Back to Login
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

export default ForgotPassword;
