const jwt = require("jsonwebtoken");
const User = require("../models/User");

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      msg: "Bad request. Please add email and password in the request body",
    });
  }

  let foundUser = await User.findOne({ email: req.body.email });
  if (foundUser) {
    const isMatch = await foundUser.comparePassword(password);

    if (isMatch) {
      const token = jwt.sign(
        { id: foundUser._id, name: foundUser.name },
        process.env.JWT_SECRET,
        {
          expiresIn: "30d",
        }
      );

      return res.status(200).json({ msg: "user logged in", token });
    } else {
      return res.status(400).json({ msg: "Bad password" });
    }
  } else {
    return res.status(400).json({ msg: "Bad credentails" });
  }
};

const dashboard = async (req, res) => {
  const luckyNumber = Math.floor(Math.random() * 100);

  res.status(200).json({
    msg: `Hello, ${req.user.name}`,
    secret: `Here is your authorized data, your lucky number is ${luckyNumber}`,
  });
};

const getAllUsers = async (req, res) => {
  let users = await User.find({});

  return res.status(200).json({ users });
};

const register = async (req, res) => {
  try {
    const { username, email, phoneNumber, password } = req.body;
    
    // Check if email already exists
    let foundUserByEmail = await User.findOne({ email: email });
    if (foundUserByEmail) {
      return res.status(400).json({ msg: "Email already in use" });
    }


    // Check if phone number already exists
    let foundUserByPhone = await User.findOne({ phoneNumber: phoneNumber });
    if (foundUserByPhone) {
      return res.status(400).json({ msg: "Phone number already in use" });
    }

    // Validate all required fields
    if (username.length && email.length && phoneNumber.length && password.length) {
      const person = new User({
        name: username,
        email: email,
        phoneNumber: phoneNumber,
        password: password,
      });
      await person.save();
      return res.status(201).json({ 
        msg: "User registered successfully",
        user: {
          name: person.name,
          email: person.email,
          phoneNumber: person.phoneNumber
        }
      });
    } else {
      return res.status(400).json({msg: "Please add all values in the request body"});
    }
  } catch (error) {
    console.error("Registration error:", error);
    return res.status(500).json({ msg: "Internal server error during registration" });
  }
};

module.exports = {
  login,
  register,
  dashboard,
  getAllUsers,
};
