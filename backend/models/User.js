const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const bcrypt = require('bcrypt');

const User = sequelize.define(
  'User',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    initials: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: '??',
    },
    department: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: '未設定',
    },
    passwordHash: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('employee', 'admin'),
      allowNull: false,
      defaultValue: 'employee',
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    password: {
      type: DataTypes.VIRTUAL,
      set(val) {
        this.setDataValue('passwordHash', bcrypt.hashSync(val, 10));
      },
    },
  },
  {
    timestamps: true,
    tableName: 'Users',
  }
);

User.prototype.validPassword = function (password) {
  return bcrypt.compareSync(password, this.passwordHash);
};

User.prototype.toJSON = function () {
  const values = { ...this.get() };
  delete values.passwordHash;
  delete values.password;
  return values;
};

module.exports = User;
