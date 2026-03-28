require('dotenv').config();
const express = require('express');
const app = express();
const main = require('./config/database');
const redisClient = require('./config/redis');
const authRouter = require('./routes/authRoutes');
const passport = require('passport');
require('./config/passport');
const cookieParser = require('cookie-parser');
const registrationRouter = require('./routes/registrationRoutes');
const eventRouter = require('./routes/eventRoutes');
const clubRouter = require('./routes/clubRoutes');
const notificationRouter = require('./routes/notificationRoutes');
const adminRoutes = require('./routes/adminRoutes')
const requestLogger = require('./middleware/requestlogger');
const uploadRouter = require('./routes/uploadRoutes');
const { testCloudinaryConnection } = require("./config/cloudinary");
const aiRouter = require('./routes/ai');

testCloudinaryConnection();
const cors = require('cors');

app.use(cors({
    origin: 'http://localhost:5173', // Vite dev server default port
    credentials: true,               // IMPORTANT — allows cookies to be sent
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));


app.use(express.json());

app.use(cookieParser());
app.use(passport.initialize());
app.use(requestLogger)

app.use('/user', authRouter);
app.use('/clubs', clubRouter);
app.use('/events', eventRouter);
app.use('/registrations', registrationRouter);
app.use('/notifications', notificationRouter);
app.use('/admin', adminRoutes);
app.use('/upload', uploadRouter);
app.use('/ai', aiRouter)

const { initNotificationJobs } = require('./jobs/notificationjobs');

const InitalizeConnection = async () => {

    try {
        await Promise.all([main(), redisClient.connect()]);
        console.log("DB connected");

        // Start notification cron jobs (reminders, cleanup)
        initNotificationJobs();

        app.listen(process.env.PORT, () => {
            console.log("Server listening at port number:" + process.env.PORT);
        })
    }
    catch (err) {
        console.log("Error:" + err);
    }
}
InitalizeConnection();