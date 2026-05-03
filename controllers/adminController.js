const { User } = require('../models');

async function getAllUsers(req, res, next) {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['passwordHash'] },
      order: [['id', 'ASC']]
    });

    res.json(users);
  } catch (error) {
    next(error);
  }
}

module.exports = { getAllUsers };
