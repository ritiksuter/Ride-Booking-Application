import axios from "axios";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";

const getCoordinates = asyncHandler(async(req, res) => {
    const apiKey = process.env.GOOGLE_MAPS_API;

    if(!apiKey) {
        throw new ApiError(402, "Incorrect Api Key");
    }

    const {address} = req.query;

    if(!address) {
        throw new ApiError(401, "Please provide the address!");
    }

    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`;

    if(!url) {
        throw new ApiError(404, "Incorrect URL for the google maps");
    }

    const response = await axios.get(url);

    if(!response) {
        throw new ApiError(404, "Unable to get the response from this URL!");
    }

    if(response.data.status !== "OK") {
        throw new ApiError(404, "Unable to fetch coordinates");
    }

    const location = response.data.results[0].geometry.location;

    if(!location) {
        throw new ApiError(404, "Location data not found!");
    }

    return res.status(200).json(new ApiResponse(200, {ltd: location.ltd, lng: location.lng}, "Location fetched successfully!"));
});

const getDistanceTime = asyncHandler(async (req, res) => {
    const {origin, destination} = req.query;

    if(!origin || !destination) {
        throw new ApiError(401, "Origin and destination are required!");
    }

    const apiKey = process.env.GOOGLE_MAPS_API;

    if(!apiKey) {
        throw new ApiError(402, "Incorrect Api Key");
    }

    const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(origin)}&destinations=${encodeURIComponent(destination)}&key=${apiKey}`;

    if(!url) {
        throw new ApiError(404, "Incorrect URL for the google maps");
    }

    const response = await axios.get(url);

    if(!response) {
        throw new ApiError(404, "Unable to get the response from this URL!");
    }

    if(response.data.status !== "OK") {
        throw new ApiError(404, "Unable to fetch distance and time");
    }

    if (response.data.rows[0].elements[0].status === 'ZERO_RESULTS') {
        throw new ApiError(404, 'No routes found');
    }

    const result = response.data.rows[0].elements[0];

    if(!result) {
        throw new ApiError(500, "Internal server error!");
    }

    return res.status(200).json(new ApiResponse(200, result, "Time and distance fetched succesfully"));
});

const getAutoCompleteSuggestions = asyncHandler(async (req, res) => {
    const {input} = req.query;

    if(!input) {
        throw new ApiError(401, "Input field is required!");
    }

    const apiKey = process.env.GOOGLE_MAPS_API;

    if(!apiKey) {
        throw new ApiError(402, "Incorrect Api Key");
    }

    const url = `https://maps.googleapis.com/maps/api/place/autocomplete/json?input=${encodeURIComponent(input)}&key=${apiKey}`;

    if(!url) {
        throw new ApiError(404, "Incorrect URL for the google maps");
    }

    const response = await axios.get(url);

     if(!response) {
        throw new ApiError(404, "Unable to get the response from this URL!");
    }

    if(response.data.status !== "OK") {
        throw new ApiError(404, "Unable to fetch suggestions!");
    }

    const suggestions = response.data.predictions.map(prediction => prediction.description).filter(value => value);

    if(!suggestions) {
        throw new ApiError(500, "Internal server error!");
    }

    return res.status(200).json(new ApiResponse(200, suggestions, "Suggestions fetched successfully!"));
});

export {getCoordinates, getDistanceTime, getAutoCompleteSuggestions};