import { Ride } from "../models/ride.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse";
import { asyncHandler } from "../utils/asyncHandler.js";
import { getDistanceTime } from "./map.controller.js";

const getFare = asyncHandler(async (req, res) => {
    const { pickup, destination } = req.body;

    if(!pickup || !destination) {
        throw new ApiError(400, "Pickup and destination are required!");
    }

    const distanceTime = await getDistanceTime().data;

    if(!distanceTime) {
        throw new ApiError(404, "Something went wrong while calculating the distance and time!");
    }

    const baseFare = {
        auto: 30,
        car: 50,
        moto: 20
    };

    const perKmRate = {
        auto: 10,
        car: 15,
        moto: 8
    };

    const perMinuteRate = {
        auto: 2,
        car: 3,
        moto: 1.5,
    }

    const fare = {
        auto: Math.round(baseFare.auto + ((distanceTime.distance.value / 1000) * perKmRate.auto) + ((distanceTime.duration.value / 60) * perMinuteRate.auto)),
        car: Math.round(baseFare.car + ((distanceTime.distance.value / 1000) * perKmRate.car) + ((distanceTime.duration.value / 60) * perMinuteRate.car)),
        moto: Math.round(baseFare.moto + ((distanceTime.distance.value / 1000) * perKmRate.moto) + ((distanceTime.duration.value / 60) * perMinuteRate.moto)),
    }

    if(!fare) {
        throw new ApiError(500, "Internal server error!");
    }

    return res.status(200).json(new ApiResponse(200, fare, "Fare calculated successfully!"));
});

const createRide = asyncHandler(async(req, res) => {
    const { userId, pickup, destination, vehicleType } = req.body;

    if(!userId || !pickup || !destination || !vehicleType) {
        throw new ApiError(400, "All fields are required!");
    }

    const fare = await getFare().data;

    if(!fare) {
        throw new ApiError(500, "Something went wrong!");
    }

    const ride = await Ride.create({
        user,
        pickup,
        destination,
        otp: getOtp(6),
        fare: fare[vehicleType],
    });

    if(!ride) {
        throw new ApiError(500, "Internal server error!");
    }
    return res.status(200).json(200, ride, "Ride Created successfully!");
});

export {getFare};