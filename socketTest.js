import { io } from "socket.io-client";

const socket = io("http://localhost:3000");

socket.on("connect", () => {
    console.log("Connected to server!", socket.id);
});

socket.on("disconnect", () => {
    console.log("Disconnected from server");
});

socket.on("bookingCreated", (data) => {
    console.log("New booking notification:", data);
});

socket.on("bookingUpdated", (data) => {
    console.log("Booking updated notification:", data);
});

socket.on("bookingDeleted", (data) => {
    console.log("Booking deleted notification:", data);
});