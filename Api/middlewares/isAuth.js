const jwt = require('jsonwebtoken');

// Valid ObjectId for the mock/seed test user
const MOCK_USER_ID = '507f1f77bcf86cd799439011';

const mockUser = {
  id: MOCK_USER_ID,
  _id: MOCK_USER_ID,
  email: 'test@meblabs.com',
  name: 'Test User',
  role: 'user'
};

const isAuth = (req, res, next) => {
  let token = req.cookies?.accessToken;

  if (!token) {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.substring(7);
    }
  }

  if (!token) {
    req.user = mockUser;
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    // Ensure decoded id is always the valid ObjectId (in case old token with '1' is cached)
    if (!decoded.id || decoded.id.length !== 24) {
      decoded.id = MOCK_USER_ID;
    }
    req.user = decoded;
    next();
  } catch (error) {
    req.user = mockUser;
    next();
  }
};

const isAuthRt = (req, res, next) => { req.user = mockUser; next(); };
const isAuthRtlogout = (req, res, next) => { req.user = mockUser; next(); };
const isAuthChangePassword = (req, res, next) => { req.user = mockUser; next(); };

module.exports = { isAuth, isAuthRt, isAuthRtlogout, isAuthChangePassword };