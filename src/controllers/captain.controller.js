import { Captain } from "../models/captain.model.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const generateAccessAndRefereshTokens = async(captainId) =>{
    try {
        const captain = await Captain.findById(captainId);
        const accessToken = captain.generateAccessToken();
        const refreshToken = captain.generateRefreshToken();

        captain.refreshToken = refreshToken;
        await captain.save({ validateBeforeSave: false });

        return {accessToken, refreshToken};


    } catch (error) {
        throw new ApiError(500, "Something went wrong while generating referesh and access token")
    }
}

const registerCaptain = asyncHandler(async (req, res) => {
  const { fullname, email, vehicle, password } = req.body;

  if (!fullname || !email || !vehicle || !password) {
    throw new ApiError(400, "All fields are required");
  }

  const isCaptainAlreadyExist = await Captain.findOne({ email });

  if (isCaptainAlreadyExist) {
    throw new ApiError(409, "Captain with email already exists");
  }

  const captain = await Captain.create({
    fullname: {
      firstname: fullname.firstname,
      lastname: fullname.lastname,
    },
    email,
    password,
    vehicle: {
      color: vehicle.color,
      plate: vehicle.plate,
      capacity: vehicle.capacity,
      vehicleType: vehicle.vehicleType,
    },
  });

  const createdCaptain = await Captain.findById(captain._id).select(
    "-password -refreshToken",
  );

  if (!createdCaptain) {
    throw new ApiError(
      500,
      "Something went wrong while registering the Captain"
    );
  }

  return res
    .status(201)
    .json(
      new ApiResponse(200, createdCaptain, "Captain registered Successfully")
    );
});

const loginCaptain = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email) {
    throw new ApiError(400, "Email is required");
  }

  const captain = await Captain.findOne({ email }).select("+password");

  if (!captain) {
    throw new ApiError(404, "Captain does not exist");
  }

  const isPasswordValid = await captain.isPasswordCorrect(password);

  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid user credentials");
  }

  const { accessToken, refreshToken } = await generateAccessAndRefereshTokens(
    captain._id,
  );

  const loggedInCaptain = await Captain.findById(captain._id).select(
    "-password -refreshToken",
  );

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        {
          captain: loggedInCaptain,
          accessToken,
          refreshToken,
        },
        "User logged In Successfully"
      )
    );
});

const getCaptainProfile = asyncHandler (async (req, res) => {
     return res
    .status(200)
    .json(new ApiResponse(
        200,
        req.captain,
        "Captain fetched successfully",
    ))
});

const logoutCaptain = asyncHandler (async (req, res) => {
    await Captain.findByIdAndUpdate(
        req.captain._id,
        {
            $unset: {
                refreshToken: 1,
            }
        },
        {
            new: true
        }
    )

    const options = {
        httpOnly: true,
        secure: true
    }

    return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "Captain logged Out"))
});

export { registerCaptain, loginCaptain, getCaptainProfile, logoutCaptain };
