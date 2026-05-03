const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const { User } = require('../models');
const { signAccessToken, createRefreshToken } = require('../controllers/authController');

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3000/api/auth/google/callback'
  }, async (accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails?.[0]?.value;
      let user = await User.findOne({ where: { email } });

      if (!user) {
        user = await User.create({
          fullName: profile.displayName,
          email,
          provider: 'google',
          googleId: profile.id,
          isEmailVerified: true,
          role: 'user'
        });
      }

      return done(null, user);
    } catch (error) {
      return done(error, null);
    }
  }));
}

async function googleCallback(req, res) {
  const accessToken = signAccessToken(req.user);
  const refreshToken = await createRefreshToken(req.user);
  res.json({ message: 'Google OAuth виконано успішно', accessToken, refreshToken });
}

module.exports = { passport, googleCallback };
