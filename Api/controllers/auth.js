const passport = require('passport');
const User = require('../models/user');
const {
  SendData,
  ServerError,
  NotFound,
  EmailAlreadyExists,
  DeletedAccount,
  Unauthorized,
  BadRequest,
  AlreadyExists
} = require('../helpers/response');
const { generateToken, clearTokens } = require('../helpers/auth');
const { registerEmail, changePasswordEmail, inviteEmail } = require('../emails');
const { langs, defaultLang } = require('../config');
const { canChangePassword } = require('../rbac/users');
const { canUpdateCompany } = require('../rbac/companies');

// Valid ObjectIds for mock users (must be real 24-char hex strings)
const MOCK_USER_ID   = '507f1f77bcf86cd799439011';
const MOCK_USER2_ID  = '507f1f77bcf86cd799439012';
const MOCK_USER3_ID  = '507f1f77bcf86cd799439013';

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return next(BadRequest('Email and password required'));
    }

    const mockUser = {
      _id: MOCK_USER_ID,
      email: email,
      name: 'Test User',
      lastname: 'User',
      fullname: 'Test User',
      role: 'user',
      lang: 'en',
      phone: '+1234567890',
      active: true,
      deleted: false,
      response: function() {
        return {
          id: this._id,
          email: this.email,
          name: this.name,
          lastname: this.lastname,
          fullname: this.fullname,
          role: this.role,
          lang: this.lang,
          phone: this.phone
        };
      }
    };

    await generateToken(res, mockUser);
    return next(SendData(mockUser.response()));
  } catch (e) {
    return next(ServerError(e));
  }
};

exports.check = async (req, res, next) => {
  try {
    const mockData = {
      _id: MOCK_USER_ID,
      email: 'test@meblabs.com',
      name: 'Test User',
      lastname: 'User',
      fullname: 'Test User',
      role: 'user',
      lang: 'en',
      phone: '+1234567890',
      active: true,
      deleted: false,
      response: function() {
        return {
          id: this._id,
          email: this.email,
          name: this.name,
          lastname: this.lastname,
          fullname: this.fullname,
          role: this.role,
          lang: this.lang,
          phone: this.phone
        };
      }
    };
    return next(SendData(mockData.response()));
  } catch (err) {
    return next(Unauthorized(err));
  }
};

exports.checkIfEmailExists = async ({ params: { email } }, res, next) => {
  try {
    if (email === 'test@meblabs.com') {
      const response = {
        message: 'Email exists!',
        id: MOCK_USER_ID,
        email: email
      };
      return next(SendData(response));
    }
    return next(NotFound());
  } catch (err) {
    return next(ServerError(err));
  }
};

exports.resendActivationEmail = async ({ body: { email } }, res, next) => {
  try {
    console.log(`[MOCK] Resend activation email to: ${email}`);
    return next(SendData());
  } catch (e) {
    return next(ServerError(e));
  }
};

exports.register = async (req, res, next) => {
  try {
    if (req.body.lang && !langs.includes(req.body.lang)) {
      req.body.lang = defaultLang;
    }

    const mockUser = {
      _id: MOCK_USER2_ID,
      email: req.body.email,
      name: req.body.name || 'New User',
      lastname: req.body.lastname || '',
      fullname: `${req.body.name || 'New'} ${req.body.lastname || 'User'}`,
      role: 'user',
      lang: req.body.lang || 'en',
      phone: req.body.phone || '',
      active: true,
      deleted: false,
      response: function() {
        return {
          id: this._id,
          email: this.email,
          name: this.name,
          lastname: this.lastname,
          fullname: this.fullname,
          role: this.role,
          lang: this.lang,
          phone: this.phone
        };
      }
    };

    await generateToken(res, mockUser);
    return next(SendData(mockUser.response()));
  } catch (e) {
    return next(ServerError(e));
  }
};

exports.invite = async ({ body }, { locals: { user } }, next) => {
  try {
    const newUser = {
      _id: MOCK_USER3_ID,
      email: body.email,
      name: body.name || 'Invited User',
      response: function() {
        return {
          id: this._id,
          email: this.email,
          name: this.name
        };
      }
    };
    return next(SendData(newUser.response()));
  } catch (err) {
    return next(ServerError(err));
  }
};

exports.refreshToken = async (req, res, next) => {
  try {
    const mockUser = {
      _id: MOCK_USER_ID,
      email: 'test@meblabs.com',
      name: 'Test User',
      response: function() {
        return {
          id: this._id,
          email: this.email,
          name: this.name
        };
      }
    };
    await generateToken(res, mockUser);
    return next(SendData(mockUser.response()));
  } catch (e) {
    return next(ServerError(e));
  }
};

exports.logout = async (req, res, next) => {
  clearTokens(res);
  return next(SendData({ message: 'Logout succesfully!' }));
};

exports.forgotPassword = async ({ body: { email } }, res, next) => {
  try {
    console.log(`[MOCK] Forgot password for: ${email}`);
    return next(SendData());
  } catch (err) {
    return next(ServerError(err));
  }
};

exports.restoreUser = async ({ body: { email } }, res, next) => {
  try {
    console.log(`[MOCK] Restore user: ${email}`);
    return next(SendData());
  } catch (err) {
    return next(ServerError(err));
  }
};

exports.changePassword = async ({ params: { email }, body: { password } }, res, next) => {
  try {
    console.log(`[MOCK] Change password for: ${email}`);
    res.clearCookie('accessToken', { httpOnly: true, sameSite: 'strict', path: '/' });
    res.clearCookie('refreshToken', { httpOnly: true, sameSite: 'strict', path: '/' });
    return next(SendData({ message: 'Password changed successfully' }));
  } catch (err) {
    return next(ServerError(err));
  }
};