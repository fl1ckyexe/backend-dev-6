const attempts = new Map();

function loginLimiter(req, res, next) {
  const email = (req.body.email || 'unknown').toLowerCase();
  const key = `${req.ip}:${email}`;
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const maxAttempts = 5;

  const data = attempts.get(key) || { count: 0, firstAttempt: now };

  if (now - data.firstAttempt > windowMs) {
    attempts.set(key, { count: 1, firstAttempt: now });
    return next();
  }

  if (data.count >= maxAttempts) {
    return res.status(429).json({
      message: 'Забагато спроб входу. Спробуйте пізніше.'
    });
  }

  data.count += 1;
  attempts.set(key, data);
  next();
}

module.exports = loginLimiter;
