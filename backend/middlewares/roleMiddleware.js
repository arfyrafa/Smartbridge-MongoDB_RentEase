/**
 * Restrict route access to specific user roles.
 * If requireGranted is true, owners must also have granted === true.
 */
const roleMiddleware = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required',
      data: null,
    });
  }

  if (!roles.includes(req.user.type)) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: you do not have permission to perform this action',
      data: null,
    });
  }

  return next();
};

/**
 * Ensure an owner account has been approved (granted) by an admin.
 */
const requireGrantedOwner = (req, res, next) => {
  if (!req.user || req.user.type !== 'owner') {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: owner role required',
      data: null,
    });
  }

  if (!req.user.granted) {
    return res.status(403).json({
      success: false,
      message: 'Your owner account is pending admin approval. You cannot manage properties until granted.',
      data: null,
    });
  }

  return next();
};

module.exports = { roleMiddleware, requireGrantedOwner };
