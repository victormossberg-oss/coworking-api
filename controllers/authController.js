import bcrypt from "bcrypt";
import User from "../models/User.js";
import jwt from "jsonwebtoken";

// REGISTRERINGS-Funktion

export const register = async (req, res) => {
    try {
        const { username, password } = req.body;

        // Kontrollera att båda fälten finns
        if (!username || !password) {
            return res.status(400).json({
                message: "Username and password are required"
            });
        }

        // Kontrollera om användaren redan finns
        const existingUser = await User.findOne({ username });

        if (existingUser) {
            return res.status(409).json({
                message: "Username already exists"
            });
        }

        // Hasha lösenordet
        const hashedPassword = await bcrypt.hash(password, 10);

        // Skapa användaren i databasen
        const user = await User.create({
            username,
            password: hashedPassword
        });

        res.status(201).json({
            message: "User registered successfully",
            user: {
                id: user._id,
                username: user.username,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Registration failed",
            error: error.message
        });
    }
};

// LOGIN-funktion
export const login = async (req, res) => {
    try {
        const { username, password } = req.body;

        // Kontrollera att uppgifterna finns
        if (!username || !password) {
            return res.status(400).json({
                message: "Username and password are required"
            });
        }

        // Hitta användaren i databasen
        const user = await User.findOne({ username });


        if (!user) {
            return res.status(401).json({
                message: "Invalid username or password"
            });
        }

        // Jämför lösenordet med bcrypt-hashen
        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );


        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid username or password"
            });
        }

        // Skapa JWT-token
        const token = jwt.sign(
            {
                id: user._id,
                username: user.username,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN
            }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                username: user.username,
                role: user.role
            }
        });

    } catch (error) {
        res.status(500).json({
            message: "Login failed",
            error: error.message
        });
    }
};