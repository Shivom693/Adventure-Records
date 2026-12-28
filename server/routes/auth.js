import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { db } from '../db/dbFallback.js';
import { escHtml, sendEmail } from '../services/emailService.js';

const router = express.Router();

// Use environment JWT_SECRET lazily to ensure dotenv has loaded before evaluation.
// ES Module imports are hoisted, so process.env may not be populated at module parse time.
let _jwtSecret = null;
export const getJwtSecret = () => {
  if (_jwtSecret) return _jwtSecret;
  const envSecret = process.env.JWT_SECRET;
  if (envSecret && envSecret !== 'adventure_records_secret_key') {
    _jwtSecret = envSecret;
  } else {
    _jwtSecret = crypto.randomBytes(64).toString('hex');
    console.warn('⚠️  JWT_SECRET not set or using default — generated ephemeral secret. Set a strong JWT_SECRET in .env for production.');
  }
  return _jwtSecret;
};

const IS_DEV = process.env.NODE_ENV !== 'production';

// 1. IN-MEMORY LOGIN ATTEMPT LIMITER (Map-based with automatic cleanup)
const loginAttempts = new Map(); // Schema: Map<ip, { count: Number, lockUntil: Number }>

// Periodic cleanup every 30 minutes to prevent memory leak under sustained attack
setInterval(() => {
  const now = Date.now();
  for (const [ip, record] of loginAttempts.entries()) {
    if (record.lockUntil < now && record.count === 0) {
      loginAttempts.delete(ip);
    } else if (record.lockUntil < now) {
      // Reset count after lockout expires
      record.count = 0;
    }
  }
}, 30 * 60 * 1000).unref();

// Cached Google Public Keys for cryptographic Firebase ID Token verification
let firebaseCertCache = { certs: null, expiresAt: 0 };
const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID || 'music-b2696';

export async function verifyFirebaseIdToken(idToken) {
  if (!idToken || typeof idToken !== 'string') {
    throw new Error('Missing Firebase ID token.');
  }

  // 1. Prefer Firebase Admin SDK if configured with service account
  try {
    const { getApps } = await import('firebase-admin/app');
    if (getApps().length > 0) {
      const { getAuth } = await import('firebase-admin/auth');
      return await getAuth().verifyIdToken(idToken);
    }
  } catch (_) {}

  // 2. Cryptographically verify JWT signature using Google's public x509 certificates
  const decodedComplete = jwt.decode(idToken, { complete: true });
  const kid = decodedComplete?.header?.kid;
  if (!kid || decodedComplete?.header?.alg !== 'RS256') {
    throw new Error('Invalid Firebase ID token format.');
  }

  if (!firebaseCertCache.certs || Date.now() >= firebaseCertCache.expiresAt) {
    const certRes = await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com');
    if (!certRes.ok) {
      throw new Error('Unable to fetch Google public keys to verify Firebase token.');
    }
    const cacheControl = certRes.headers.get('cache-control') || '';
    const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
    const maxAgeMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3600 * 1000;
    firebaseCertCache = {
      certs: await certRes.json(),
      expiresAt: Date.now() + maxAgeMs
    };
  }

  const publicCert = firebaseCertCache.certs?.[kid];
  if (!publicCert) {
    throw new Error('Firebase token key ID not recognized.');
  }

  const verified = jwt.verify(idToken, publicCert, {
    algorithms: ['RS256'],
    audience: FIREBASE_PROJECT_ID,
    issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`
  });

  if (!verified?.sub) {
    throw new Error('Invalid Firebase token subject.');
  }
  return verified;
}

const checkLoginAttempts = (ip) => {
  const record = loginAttempts.get(ip);
  if (record && record.lockUntil > Date.now()) {
    const minutesLeft = Math.ceil((record.lockUntil - Date.now()) / (60 * 1000));
    return { blocked: true, minutesLeft };
  }
  return { blocked: false };
};

const recordLoginFailure = (ip) => {
  const record = loginAttempts.get(ip);
  if (!record) {
    loginAttempts.set(ip, { count: 1, lockUntil: 0 });
  } else {
    record.count += 1;
    // Lock out for 15 minutes after 5 failures
    if (record.count >= 5) {
      record.lockUntil = Date.now() + 15 * 60 * 1000;
    }
  }
};

const clearLoginFailures = (ip) => {
  loginAttempts.delete(ip);
};

// JWT Authentication Middleware
export const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'No authentication token provided.' });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await db.users.findById(decoded.id || decoded._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    const tokenVersion = typeof decoded.sv === 'number' ? decoded.sv : 0;
    const currentVersion = typeof user.sessionVersion === 'number' ? user.sessionVersion : 0;
    if (tokenVersion < currentVersion) {
      return res.status(401).json({ message: 'Session has been signed out. Please log in again.' });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired token.' });
  }
};

// 2. SIGN UP ROUTE (Generates Verification OTP)
router.post('/signup', async (req, res) => {
  const { email, password, name, artistName, role, phone } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    const existingUser = await db.users.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists.' });
    }

    // Generate 6-digit OTP code using crypto for better randomness
    const generatedOtp = crypto.randomInt(100000, 999999).toString();
    const hashedPassword = await bcrypt.hash(password, 12);
    
    // Default stats
    const defaultStats = {
      streams: 0,
      listeners: 0,
      balance: 0,
      totalRoyalties: 0,
      payouts: [],
      verificationStatus: 'None',
      isActive: false, // Account disabled until OTP verified
      otpCode: generatedOtp,
      twoFactorEnabled: false,
      loginHistory: []
    };

    const safeRole = role === 'Label' ? 'Label' : 'Artist';

    const newUser = await db.users.create({
      email,
      password: hashedPassword,
      name: name || '',
      artistName: artistName || name || 'New Artist',
      role: safeRole,
      phone: phone || '',
      ...defaultStats
    });

    if (IS_DEV) {
      console.log(`📬 [OTP DISPATCH] Verification OTP generated for ${email}`);
    }

    sendEmail({
      to: newUser.email,
      fromName: 'Adventure Records',
      subject: 'Your Adventure Records Verification Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; background-color: #0d0d12; color: #ffffff; padding: 24px; border-radius: 12px; border: 1px solid #27272a;">
          <h2 style="color: #ffffff; text-align: center;">Adventure Records</h2>
          <p style="color: #a1a1aa; font-size: 14px; text-align: center;">Email Verification Code</p>
          <div style="background-color: #18181b; border: 1px solid #3f3f46; border-radius: 10px; padding: 20px; text-align: center; margin: 20px 0;">
            <span style="font-family: monospace; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #ffffff;">${escHtml(generatedOtp)}</span>
          </div>
          <p style="color: #a1a1aa; font-size: 12px; text-align: center;">Enter this code to activate your Adventure Records account.</p>
        </div>
      `
    }).catch(() => {});

    res.status(200).json({
      message: 'Signup details accepted. Verification OTP code has been dispatched.',
      email: newUser.email,
      otpSent: true
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during signup.', error: error.message });
  }
});

// 3. VERIFY OTP ROUTE (Activates Account)
router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({ message: 'Email and OTP verification code are required.' });
  }

  try {
    const user = await db.users.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (user.otpCode !== otp) {
      return res.status(400).json({ message: 'Invalid or expired OTP code.' });
    }

    // Activate account
    const updatedUser = await db.users.findByIdAndUpdate(user._id || user.id, {
      isActive: true,
      otpCode: null
    });

    res.status(200).json({
      message: 'Email address verified and account activated. You can now login.',
      success: true
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during OTP verification.', error: error.message });
  }
});

// 4. LOGIN ROUTE (Rate-limited, Tracks IP/Device, Verifies OTP Activation)
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const ip = req.ip || req.socket.remoteAddress;
  const userAgent = req.headers['user-agent'] || 'Unknown Device';

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  // Check login rate limit
  const limitCheck = checkLoginAttempts(ip);
  if (limitCheck.blocked) {
    return res.status(429).json({ 
      message: `Too many failed attempts. Access locked for this IP. Try again in ${limitCheck.minutesLeft} minutes.` 
    });
  }

  try {
    const user = await db.users.findOne({ email });
    if (!user) {
      recordLoginFailure(ip);
      return res.status(400).json({ message: 'Invalid credentials.' });
    }

    // Verify account activation
    if (user.isActive === false) {
      return res.status(401).json({ message: 'Account is inactive. Please verify your OTP first.' });
    }

    if (!user.password) {
      return res.status(400).json({ message: 'Password account is not configured. Please use Google login.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      recordLoginFailure(ip);
      return res.status(400).json({ message: 'Invalid credentials.' });
    }

    // Clear IP failure counts
    clearLoginFailures(ip);

    // Data Minimization: Store only minimal security session log (Max 3 entries)
    const loginLogs = [...(user.loginHistory || [])];
    loginLogs.unshift({
      userAgent: userAgent.split(') ')[0].replace('Mozilla/5.0 (', '') || 'Web Session',
      timestamp: new Date().toISOString()
    });
    
    const updatedLogs = loginLogs.slice(0, 3);
    await db.users.findByIdAndUpdate(user._id || user.id, { loginHistory: updatedLogs });

    // Generate JWT
    const token = jwt.sign(
      { id: user._id || user.id, email: user.email, role: user.role, sv: user.sessionVersion || 0 }, 
      getJwtSecret(), 
      { expiresIn: '12h' }
    );

    const userResponse = { ...user, loginHistory: updatedLogs };
    delete userResponse.password;
    delete userResponse.otpCode;
    delete userResponse.resetOtpCode;
    delete userResponse.resetOtpExpires;


    res.status(200).json({
      message: 'Login successful!',
      token,
      user: userResponse
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login.', error: error.message });
  }
});

// 5. ADMIN-ONLY LOGIN ROUTE (Dedicated gate — only Admin role users may authenticate)
router.post('/admin-login', async (req, res) => {
  const { email, password } = req.body;
  const ip = req.ip || req.socket.remoteAddress;
  const userAgent = req.headers['user-agent'] || 'Unknown Device';

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  // Check login rate limit (shared with regular login limiter)
  const limitCheck = checkLoginAttempts(ip);
  if (limitCheck.blocked) {
    return res.status(429).json({ 
      message: `Too many failed attempts. Access locked for this IP. Try again in ${limitCheck.minutesLeft} minutes.` 
    });
  }

  try {
    const user = await db.users.findOne({ email });

    // Always record failure for invalid email to prevent enumeration
    if (!user) {
      recordLoginFailure(ip);
      return res.status(401).json({ message: 'Invalid admin credentials. Access denied.' });
    }

    // ⛔ Block non-Admin users immediately — even before checking password
    if (user.role !== 'Admin') {
      recordLoginFailure(ip);
      return res.status(403).json({ message: 'Unauthorized. Access restricted to authorized platform administrators.' });
    }

    if (user.isActive === false) {
      return res.status(401).json({ message: 'Admin account is inactive. Contact system administrator.' });
    }

    if (!user.password) {
      return res.status(400).json({ message: 'Password not configured for this admin account.' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      recordLoginFailure(ip);
      return res.status(401).json({ message: 'Invalid admin credentials. Access denied.' });
    }

    // Clear IP failure counts on success
    clearLoginFailures(ip);

    // Log admin access
    const loginLogs = [...(user.loginHistory || [])];
    loginLogs.unshift({
      userAgent: userAgent.split(') ')[0].replace('Mozilla/5.0 (', '') || 'Admin Web Session',
      timestamp: new Date().toISOString()
    });
    const updatedLogs = loginLogs.slice(0, 5);
    await db.users.findByIdAndUpdate(user._id || user.id, { loginHistory: updatedLogs });

    if (IS_DEV) {
      console.log(`🔐 [ADMIN LOGIN] Authenticated: ${email}`);
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user._id || user.id, email: user.email, role: user.role, sv: user.sessionVersion || 0 },
      getJwtSecret(),
      { expiresIn: '8h' }
    );

    const userResponse = { ...user, loginHistory: updatedLogs };
    delete userResponse.password;
    delete userResponse.otpCode;
    delete userResponse.resetOtpCode;
    delete userResponse.resetOtpExpires;

    res.status(200).json({
      message: 'Admin authentication successful.',
      token,
      user: userResponse
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during admin authentication.', error: error.message });
  }
});

// 6. SOCIAL / GOOGLE SYNC ROUTE (Cryptographically verifies Firebase ID token)
router.post('/firebase-sync', async (req, res) => {
  const { email, name, artistName, phone, firebaseUid, idToken: bodyToken } = req.body;
  const authHeader = req.headers['authorization'];
  const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const idToken = bodyToken || bearerToken;
  const ip = req.ip || req.socket.remoteAddress;

  if (!idToken) {
    return res.status(401).json({ message: 'Valid Firebase ID token is required.' });
  }

  let verifiedClaims;
  try {
    verifiedClaims = await verifyFirebaseIdToken(idToken);
  } catch (err) {
    return res.status(401).json({ message: 'Invalid or expired Firebase ID token.' });
  }

  const verifiedEmail = String(verifiedClaims.email || '').toLowerCase().trim();
  const verifiedUid = String(verifiedClaims.uid || verifiedClaims.sub || '').trim();

  if (!verifiedEmail) {
    return res.status(401).json({ message: 'Verified email claim missing from Firebase token.' });
  }

  if (email && String(email).toLowerCase().trim() !== verifiedEmail) {
    return res.status(403).json({ message: 'Forbidden. Email does not match verified Firebase token.' });
  }

  if (firebaseUid && String(firebaseUid).trim() !== verifiedUid) {
    return res.status(403).json({ message: 'Forbidden. UID does not match verified Firebase token.' });
  }

  const adminEmail = (process.env.ADMIN_EMAIL || 'adventureof693@gmail.com').toLowerCase().trim();
  const resolvedRole = verifiedEmail === adminEmail ? 'Admin' : 'Artist';

  try {
    let user = await db.users.findOne({ email: verifiedEmail });

    if (!user) {
      const defaultStats = {
        streams: 0,
        listeners: 0,
        balance: 0,
        totalRoyalties: 0,
        payouts: [],
        verificationStatus: 'None',
        isActive: true, // Google registered accounts bypass registration OTP
        twoFactorEnabled: false,
        loginHistory: [{ ip, userAgent: 'Google Sign-in popup Auth', timestamp: new Date().toISOString() }]
      };

      user = await db.users.create({
        email: verifiedEmail,
        name: name || verifiedClaims.name || '',
        artistName: artistName || name || verifiedClaims.name || 'Google Artist',
        role: resolvedRole,
        phone: phone || '',
        firebaseUid: verifiedUid,
        ...defaultStats
      });
    } else {
      // Sync UID & Append session log (never elevate role from client input)
      const updates = { isActive: true, role: resolvedRole };
      if (verifiedUid && !user.firebaseUid) updates.firebaseUid = verifiedUid;
      
      const loginLogs = [...(user.loginHistory || [])];
      loginLogs.unshift({ ip, userAgent: 'Google Sign-in popup Auth', timestamp: new Date().toISOString() });
      updates.loginHistory = loginLogs.slice(0, 10);

      user = await db.users.findByIdAndUpdate(user._id || user.id, updates);
    }

    const token = jwt.sign(
      { id: user._id || user.id, email: user.email, role: resolvedRole, sv: user.sessionVersion || 0 }, 
      getJwtSecret(), 
      { expiresIn: '12h' }
    );

    const userResponse = { ...user, role: resolvedRole };
    delete userResponse.password;
    delete userResponse.otpCode;
    delete userResponse.resetOtpCode;

    res.status(200).json({
      message: 'Firebase sync successful!',
      token,
      user: userResponse
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during sync.', error: error.message });
  }
});

// 6. TOGGLE 2FA ENCRYPTION SWITCH
router.put('/profile/2fa', authenticateToken, async (req, res) => {
  const { enabled } = req.body;
  
  if (enabled === undefined) {
    return res.status(400).json({ message: '2FA enable state required.' });
  }

  try {
    const updatedUser = await db.users.findByIdAndUpdate(req.user._id || req.user.id, {
      twoFactorEnabled: !!enabled
    });
    
    const userResponse = { ...updatedUser };
    delete userResponse.password;

    res.status(200).json({
      message: enabled ? 'Two-Factor Authentication activated.' : 'Two-Factor Authentication disabled.',
      user: userResponse
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error updating 2FA settings.' });
  }
});

// 7. GET PROFILE DETAILS
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    const userResponse = { ...req.user };
    delete userResponse.password;
    res.status(200).json({ user: userResponse });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching profile details.' });
  }
});

// 8. CHANGE PASSWORD ROUTE
router.put('/change-password', authenticateToken, async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!newPassword || newPassword.length < 8) {
    return res.status(400).json({ message: 'New password must be at least 8 characters long.' });
  }

  try {
    const user = await db.users.findById(req.user._id || req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (user.password) {
      if (!currentPassword) {
        return res.status(400).json({ message: 'Current password is required.' });
      }
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Current password is incorrect.' });
      }
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await db.users.findByIdAndUpdate(user._id || user.id, { password: hashedPassword });

    res.status(200).json({ message: 'Password updated successfully!' });
  } catch (error) {
    res.status(500).json({ message: 'Server error updating password.', error: error.message });
  }
});

// 9. FORGOT PASSWORD ROUTE (Generates & Sends OTP)
router.post('/forgot-password', async (req, res) => {
  const { email } = req.body;

  if (!email || !email.includes('@')) {
    return res.status(400).json({ message: 'Valid email address is required.' });
  }

  try {
    const user = await db.users.findOne({ email });
    
    // Always return success response to prevent email enumeration attack
    if (user) {
      const generatedOtp = crypto.randomInt(100000, 999999).toString();
      await db.users.findByIdAndUpdate(user._id || user.id, {
        resetOtpCode: generatedOtp,
        resetOtpExpires: Date.now() + 15 * 60 * 1000 // 15 mins
      });

      if (IS_DEV) {
        console.log(`📬 [RESET PASSWORD OTP] Code generated for ${email}`);
      }

      sendEmail({
        to: user.email,
        fromName: 'Adventure Records Security',
        subject: 'Adventure Records Password Reset Code',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; background-color: #0d0d12; color: #ffffff; padding: 24px; border-radius: 12px; border: 1px solid #27272a;">
            <h2 style="color: #ffffff; text-align: center;">Password Reset Code</h2>
            <div style="background-color: #18181b; border: 1px solid #3f3f46; border-radius: 10px; padding: 20px; text-align: center; margin: 20px 0;">
              <span style="font-family: monospace; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #ffffff;">${escHtml(generatedOtp)}</span>
            </div>
            <p style="color: #a1a1aa; font-size: 12px; text-align: center;">This code expires in 15 minutes.</p>
          </div>
        `
      }).catch(() => {});
    }

    res.status(200).json({
      message: 'If an account exists for this email, password reset instructions have been sent.',
      success: true
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error handling password reset request.' });
  }
});

// 10. RESET PASSWORD ROUTE (Verifies OTP & Sets New Password)
router.post('/reset-password', async (req, res) => {
  const { email, otp, newPassword } = req.body;

  if (!email || !otp || !newPassword) {
    return res.status(400).json({ message: 'Email, OTP code, and new password are required.' });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({ message: 'New password must be at least 8 characters long.' });
  }

  try {
    const user = await db.users.findOne({ email });
    if (!user || user.resetOtpCode !== otp || !user.resetOtpExpires || Date.now() > user.resetOtpExpires) {
      return res.status(400).json({ message: 'Invalid or expired OTP code.' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await db.users.findByIdAndUpdate(user._id || user.id, {
      password: hashedPassword,
      resetOtpCode: null,
      resetOtpExpires: null
    });

    res.status(200).json({
      message: 'Password successfully reset! You can now log in with your new password.',
      success: true
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error resetting password.' });
  }
});

// 10b. VERIFY CURRENT SESSION ROUTE (Used to validate backend Admin JWT sessions)
router.get('/me', authenticateToken, async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  const userResponse = { ...req.user };
  delete userResponse.password;
  delete userResponse.otpCode;
  delete userResponse.resetOtpCode;
  delete userResponse.resetOtpExpires;
  res.status(200).json({ user: userResponse });
});

// 10c. EXPLICIT LOGOUT ROUTE (Clears cookies, increments sessionVersion, revokes Firebase refresh tokens)
router.post('/logout', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');

  // Clear any possible session/auth cookies with matching path/flags
  const cookieNames = ['session', 'token', 'auth_token'];
  const clearCookies = cookieNames.flatMap((name) => [
    `${name}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=Lax`,
    `${name}=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly; SameSite=None; Secure`,
  ]);
  res.setHeader('Set-Cookie', clearCookies);

  const authHeader = req.headers['authorization'];
  const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  let revokedUid = null;

  if (bearerToken) {
    // 1. Try revoking backend JWT session via sessionVersion increment
    try {
      const decoded = jwt.verify(bearerToken, getJwtSecret());
      const userId = decoded?.id || decoded?._id;
      if (userId) {
        const user = await db.users.findById(userId);
        if (user) {
          await db.users.findByIdAndUpdate(userId, {
            sessionVersion: (user.sessionVersion || 0) + 1
          });
          if (user.firebaseUid) revokedUid = user.firebaseUid;
        }
      }
    } catch {
      // Token may be a Firebase ID token or already expired — try Firebase check next
    }

    // 2. Try verifying as Firebase ID token and revoking refresh tokens via Firebase Admin (if initialized)
    if (!revokedUid) {
      try {
        const decodedFb = await verifyFirebaseIdToken(bearerToken);
        revokedUid = decodedFb?.uid || decodedFb?.sub || null;
      } catch {
        // Ignore invalid/expired token during logout
      }
    }
  }

  if (revokedUid) {
    try {
      const { getApps } = await import('firebase-admin/app');
      if (getApps().length > 0) {
        const { getAuth } = await import('firebase-admin/auth');
        await getAuth().revokeRefreshTokens(revokedUid);
      }
    } catch (err) {
      console.warn('[Logout] Firebase refresh token revoke skipped:', err?.message || err);
    }
  }

  return res.status(200).json({ success: true, message: 'Logged out successfully.' });
});

// 11. ACTIVE SESSIONS MONITORING ROUTE
router.get('/sessions', authenticateToken, async (req, res) => {
  try {
    const user = await db.users.findById(req.user._id || req.user.id);
    const sessions = user ? user.loginHistory || [] : [];
    res.status(200).json({ sessions });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching session logs.' });
  }
});

// 12. REVOKE OTHER SESSIONS ROUTE
router.post('/revoke-sessions', authenticateToken, async (req, res) => {
  try {
    const user = await db.users.findById(req.user._id || req.user.id);
    const recentSession = (user.loginHistory || []).slice(0, 1);
    await db.users.findByIdAndUpdate(user._id || user.id, {
      loginHistory: recentSession,
      sessionVersion: (user.sessionVersion || 0) + 1
    });
    res.status(200).json({ message: 'All other active session tokens revoked successfully.', sessions: recentSession });
  } catch (error) {
    res.status(500).json({ message: 'Error revoking sessions.' });
  }
});

// 13. ACCOUNT DELETION ROUTE (GDPR / DPDP Privacy Compliance)
router.delete('/account', authenticateToken, async (req, res) => {
  const { password } = req.body;

  try {
    const user = await db.users.findById(req.user._id || req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (user.password) {
      if (!password) {
        return res.status(400).json({ message: 'Password confirmation is required to delete your account.' });
      }
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(400).json({ message: 'Incorrect password confirmation.' });
      }
    }

    await db.users.findByIdAndUpdate(user._id || user.id, { isActive: false, deletedAt: new Date().toISOString() });
    res.status(200).json({ message: 'Account scheduled for deletion and session terminated successfully.' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting account.' });
  }
});

// 14. APPROVE ARTIST ID VERIFICATION (Admin only)
router.put('/admin/users/:userId/verify', authenticateToken, async (req, res) => {
  if (req.user.role !== 'Admin') {
    return res.status(403).json({ message: 'Forbidden. Admin credentials required.' });
  }

  const { status } = req.body; // 'Verified' or 'None'
  if (!['Verified', 'None'].includes(status)) {
    return res.status(400).json({ message: 'Invalid verification status.' });
  }

  try {
    const user = await db.users.findByIdAndUpdate(req.params.userId, {
      verificationStatus: status
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    res.status(200).json({
      message: `User verification badge updated to ${status} successfully!`
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error updating verification badge.' });
  }
});

export default router;
