import { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Badge } from 'react-bootstrap';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../api/axios';
import { showSuccess, showError } from './Toast';

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 8) {
      showError('Password must be at least 8 characters');
      return;
    }
    if (password !== confirmPassword) {
      showError('Passwords do not match');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post(`/user/reset-password/${token}`, { password });
      showSuccess(res.data.message);
      navigate('/login');
    } catch (err) {
      showError(err.response?.data?.message || 'Reset failed');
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
                    Security Update
                  </Badge>
                  <h2 className="fw-bold mb-1">Reset Password</h2>
                  <p className="text-secondary small mb-0">
                    Set a new password for your account
                  </p>
                </div>

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-3" controlId="reset-password">
                    <Form.Label className="small fw-semibold text-light">New Password</Form.Label>
                    <Form.Control
                      type="password"
                      className="re-glass-input"
                      minLength={8}
                      placeholder="At least 8 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </Form.Group>

                  <Form.Group className="mb-4" controlId="reset-confirm-password">
                    <Form.Label className="small fw-semibold text-light">Confirm Password</Form.Label>
                    <Form.Control
                      type="password"
                      className="re-glass-input"
                      minLength={8}
                      placeholder="Re-enter password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      required
                    />
                  </Form.Group>

                  <Button
                    type="submit"
                    className="w-100 re-glass-btn"
                    disabled={submitting}
                  >
                    {submitting ? 'Resetting...' : 'Reset Password'}
                  </Button>
                </Form>

                <p className="text-center text-secondary small mt-4 mb-0">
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

export default ResetPassword;
