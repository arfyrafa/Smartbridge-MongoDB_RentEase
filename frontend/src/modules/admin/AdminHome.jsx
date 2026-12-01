import { useState, useEffect, useCallback } from 'react';
import {
  Container,
  Row,
  Col,
  Card,
  Tabs,
  Tab,
  Table,
  Badge,
  Button,
  Spinner,
  Alert,
} from 'react-bootstrap';
import api from '../../api/axios';
import { useCurrency } from '../../context/CurrencyContext';
import ConfirmDialog from '../../components/ConfirmDialog';
import { showSuccess, showError } from '../common/Toast';

const AdminHome = () => {
  const { formatPrice } = useCurrency();
  const [activeTab, setActiveTab] = useState('users');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [confirmTarget, setConfirmTarget] = useState(null); // { kind: 'user' | 'property', item }
  const [confirmLoading, setConfirmLoading] = useState(false);

  const fetchAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, propsRes, bookingsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/properties'),
        api.get('/admin/bookings'),
      ]);
      setStats(statsRes.data.data);
      setUsers(usersRes.data.data || []);
      setProperties(propsRes.data.data || []);
      setBookings(bookingsRes.data.data || []);
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllAdminData();
  }, [fetchAllAdminData]);

  const handleToggleGrant = async (userItem) => {
    try {
      const res = await api.patch(`/admin/users/${userItem._id}/grant`, {
        granted: !userItem.granted,
      });
      showSuccess(res.data.message);
      fetchAllAdminData();
    } catch (err) {
      showError(err.response?.data?.message || 'Failed to update owner grant status');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    setConfirmLoading(true);
    try {
      if (confirmTarget.kind === 'user') {
        const res = await api.delete(`/admin/users/${confirmTarget.item._id}`);
        showSuccess(res.data.message);
      } else {
        const res = await api.delete(`/admin/properties/${confirmTarget.item._id}`);
        showSuccess(res.data.message);
      }
      setConfirmTarget(null);
      fetchAllAdminData();
    } catch (err) {
      showError(err.response?.data?.message || 'Delete operation failed');
    } finally {
      setConfirmLoading(false);
    }
  };

  return (
    <Container className="py-4">
      <div className="mb-4">
        <h2 className="fw-bold mb-1">Admin Dashboard</h2>
        <p className="text-secondary mb-0">
          Approve owner accounts, monitor platform listings, and oversee all bookings.
        </p>
      </div>

      {stats && (
        <Row className="g-3 mb-4">
          <Col xs={12} sm={6} lg={3}>
            <Card className="re-surface p-3 h-100">
              <div className="text-secondary small">Total Users</div>
              <div className="fs-3 fw-bold text-info">{stats.users.total}</div>
              <div className="small text-secondary">
                {stats.users.renters} Renters · {stats.users.owners} Owners
              </div>
            </Card>
          </Col>
          <Col xs={12} sm={6} lg={3}>
            <Card className="re-surface p-3 h-100">
              <div className="text-secondary small">Pending Owners</div>
              <div className="fs-3 fw-bold text-warning">{stats.users.pendingOwners}</div>
              <div className="small text-secondary">Awaiting approval</div>
            </Card>
          </Col>
          <Col xs={12} sm={6} lg={3}>
            <Card className="re-surface p-3 h-100">
              <div className="text-secondary small">Total Properties</div>
              <div className="fs-3 fw-bold text-success">{stats.properties.total}</div>
              <div className="small text-secondary">{stats.properties.available} Available</div>
            </Card>
          </Col>
          <Col xs={12} sm={6} lg={3}>
            <Card className="re-surface p-3 h-100">
              <div className="text-secondary small">Total Bookings</div>
              <div className="fs-3 fw-bold text-light">{stats.bookings.total}</div>
              <div className="small text-secondary">
                {stats.bookings.pending} Pending · {stats.bookings.booked} Booked ·{' '}
                {stats.bookings.cancelled} Cancelled
              </div>
            </Card>
          </Col>
        </Row>
      )}

      {loading ? (
        <div className="text-center py-5">
          <Spinner animation="border" variant="info" />
        </div>
      ) : (
        <Tabs activeKey={activeTab} onSelect={(k) => setActiveTab(k || 'users')} className="mb-4">
          <Tab eventKey="users" title={`All Users (${users.length})`}>
            {users.length === 0 ? (
              <Alert variant="secondary" className="bg-dark text-light border-secondary">
                No users found.
              </Alert>
            ) : (
              <div className="table-responsive re-surface p-3">
                <Table variant="dark" hover responsive className="mb-0 align-middle">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Granted</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u._id}>
                        <td className="small text-secondary">{u._id.slice(-6)}</td>
                        <td>{u.name}</td>
                        <td>{u.email}</td>
                        <td>
                          <Badge bg="info" text="dark" className="text-uppercase">
                            {u.type}
                          </Badge>
                        </td>
                        <td>
                          {u.type === 'owner' ? (
                            <Badge bg={u.granted ? 'success' : 'warning'} text={u.granted ? undefined : 'dark'}>
                              {u.granted ? 'Granted' : 'Pending'}
                            </Badge>
                          ) : (
                            <span className="text-secondary small">N/A</span>
                          )}
                        </td>
                        <td>
                          <div className="d-flex gap-2">
                            {u.type === 'owner' && (
                              <Button
                                size="sm"
                                variant={u.granted ? 'outline-warning' : 'outline-success'}
                                onClick={() => handleToggleGrant(u)}
                              >
                                {u.granted ? 'Ungrant' : 'Grant'}
                              </Button>
                            )}
                            {u.type !== 'admin' && (
                              <Button
                                size="sm"
                                variant="outline-danger"
                                onClick={() => setConfirmTarget({ kind: 'user', item: u })}
                              >
                                Delete
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </Tab>

          <Tab eventKey="properties" title={`All Properties (${properties.length})`}>
            {properties.length === 0 ? (
              <Alert variant="secondary" className="bg-dark text-light border-secondary">
                No properties found.
              </Alert>
            ) : (
              <div className="table-responsive re-surface p-3">
                <Table variant="dark" hover responsive className="mb-0 align-middle">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Owner</th>
                      <th>Address</th>
                      <th>Type</th>
                      <th>Price</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {properties.map((p) => (
                      <tr key={p._id}>
                        <td className="small text-secondary">{p._id.slice(-6)}</td>
                        <td>{p.ownerId?.name || p.ownerName}</td>
                        <td>{p.propertyAddress}</td>
                        <td className="text-capitalize">
                          {p.propertyType} ({p.propertyAdType})
                        </td>
                        <td>{formatPrice(p.propertyAmt)}</td>
                        <td>
                          <Badge bg={p.isAvailable ? 'success' : 'danger'}>
                            {p.isAvailable ? 'Available' : 'Unavailable'}
                          </Badge>
                        </td>
                        <td>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => setConfirmTarget({ kind: 'property', item: p })}
                          >
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </Tab>

          <Tab eventKey="bookings" title={`All Bookings (${bookings.length})`}>
            {bookings.length === 0 ? (
              <Alert variant="secondary" className="bg-dark text-light border-secondary">
                No bookings found.
              </Alert>
            ) : (
              <div className="table-responsive re-surface p-3">
                <Table variant="dark" hover responsive className="mb-0 align-middle">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Property</th>
                      <th>Owner</th>
                      <th>Renter</th>
                      <th>Phone</th>
                      <th>Status</th>
                      <th>Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b._id}>
                        <td className="small text-secondary">{b._id.slice(-6)}</td>
                        <td>{b.propertyId?.propertyAddress || 'Property removed'}</td>
                        <td>{b.ownerId?.name || '-'}</td>
                        <td>{b.userName}</td>
                        <td>{b.phone}</td>
                        <td>
                          <Badge
                            bg={
                              b.bookingStatus === 'booked'
                                ? 'success'
                                : b.bookingStatus === 'pending'
                                  ? 'warning'
                                  : 'secondary'
                            }
                            text={b.bookingStatus === 'pending' ? 'dark' : undefined}
                            className="text-uppercase"
                          >
                            {b.bookingStatus}
                          </Badge>
                        </td>
                        <td>{new Date(b.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              </div>
            )}
          </Tab>
        </Tabs>
      )}

      <ConfirmDialog
        show={Boolean(confirmTarget)}
        title={confirmTarget?.kind === 'user' ? 'Delete User' : 'Delete Property'}
        message={
          confirmTarget?.kind === 'user'
            ? `Are you sure you want to delete user "${confirmTarget?.item?.name}"?`
            : `Are you sure you want to delete property "${confirmTarget?.item?.propertyAddress}"?`
        }
        confirmText="Delete"
        loading={confirmLoading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />
    </Container>
  );
};

export default AdminHome;
