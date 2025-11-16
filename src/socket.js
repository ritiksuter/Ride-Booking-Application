import socketIo from 'socket.io';
import { User } from './models/user.model.js';
import { Captain } from './models/captain.model.js';

let io;

function initializeSocket(server) {
    io = socketIo(server, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST']
        }
    });

    io.on('connection', (socket) => {
        console.log(`Client connected : ${socket.id}`);

        socket.on('join', async (data) => {
            const {userId, userType} = data;

            if(userType === 'User') {
                await User.findByIdAndUpdate(userId, {socketId: socket.id});
            }
            else if(userType === 'Captain') {
                await Captain.findByIdAndUpdate(userId, {socketId: socket.id});
            }
        });
    });
}