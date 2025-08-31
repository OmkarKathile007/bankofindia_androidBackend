// routes/enroll.js
const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Device = require('../models/Device');
const SimProfile = require('../models/SimProfile');
const BehaviorSample = require('../models/BehaviorSample');

// router.post('/', async (req, res) => {
//     try {
//         const { name, email, deviceId, samples, location, simInfo, deviceDetails } = req.body;

//         // Save user
//         let user = await User.findOne({ email });
//         if (!user) {
//             user = new User({ name, email });
//             await user.save();
//         }

//         // Save device details
//         const device = new Device({
//             userId: user._id,
//             androidIdHash: deviceId,
//             model: deviceDetails.model,
//             osVersion: deviceDetails.osVersion,
//             isEmulator: deviceDetails.isEmulator,
//             isRooted: deviceDetails.isRooted,
//             lastLatitude: location?.latitude,
//             lastLongitude: location?.longitude
//         });
//         await device.save();

//         // Save SIM profile
//         const simProfile = new SimProfile({
//             userId: user._id,
//             deviceId: device._id,
//             simCount: simInfo?.simCount || 0,
//             carriers: [simInfo?.carrier || ''],
//             mccMncs: [`${simInfo?.countryIso || '000'}-01`],
//             isRoaming: false
//         });
//         await simProfile.save();

//         // Save behavior samples
//         const behaviorSamples = samples.map(sample => ({
//             userId: user._id,
//             deviceId: device._id,
//             touchCoordinates: sample.touchCoordinates,
//             pressurePattern: sample.pressurePattern,
//             velocityPattern: sample.velocityPattern,
//             accelerometer: sample.accelerometer,
//             gyroscope: sample.gyroscope
//         }));

//         await BehaviorSample.insertMany(behaviorSamples);

//         res.status(201).json({ success: true, userId: user._id });
//     } catch (error) {
//         console.error('Enroll error:', error);
//         res.status(500).json({ success: false, error: error.message });
//     }
// });
// routes/enroll.js
// router.post('/', async (req, res) => {
//     try {
//         const { name, email, deviceId, samples, deviceDetails } = req.body;

//         // For development, we'll create a user if one doesn't exist
//         let user = await User.findOne({ email });
//         if (!user) {
//             user = new User({ name, email });
//             await user.save();
//         }

//         // Create or update device
//         let device = await Device.findOne({ androidIdHash: deviceId });
//         if (!device) {
//             device = new Device({
//                 userId: user._id,
//                 androidIdHash: deviceId,
//                 model: deviceDetails.model,
//                 osVersion: deviceDetails.osVersion,
//                 isEmulator: deviceDetails.isEmulator,
//                 isRooted: deviceDetails.isRooted
//             });
//             await device.save();
//         }

//         res.status(201).json({
//             success: true,
//             userId: user._id,
//             message: "Enrollment successful"
//         });
//     } catch (error) {
//         console.error('Enroll error:', error);
//         res.status(500).json({
//             success: false,
//             error: error.message || "Unknown error occurred"
//         });
//     }
// });

router.post('/', async (req, res) => {
    try {
        const {
            name,
            email,
            deviceId,
            samples = [],
            deviceDetails,
            location,
            simInfo,
            accelerometerData = [],
            gyroscopeData = []
        } = req.body;

        // Create or update user
        let user = await User.findOne({ email });
        if (!user) {
            user = new User({ name, email });
            await user.save();
        }

        // Create or update device
        let device = await Device.findOne({ androidIdHash: deviceId });
        if (!device) {
            device = new Device({
                userId: user._id,
                androidIdHash: deviceId,
                model: deviceDetails.model,
                osVersion: deviceDetails.osVersion,
                isEmulator: deviceDetails.isEmulator,
                isRooted: deviceDetails.isRooted,
                ...(location && {
                    lastLatitude: location.latitude,
                    lastLongitude: location.longitude
                })
            });
            await device.save();
        }

        // Save SIM profile if available
        if (simInfo) {
            let simProfile = await SimProfile.findOne({ userId: user._id });
            if (!simProfile) {
                simProfile = new SimProfile({
                    userId: user._id,
                    deviceId: device._id,
                    simCount: simInfo.simCount,
                    carriers: [simInfo.carrier],
                    mccMncs: [`${simInfo.countryIso}-01`],
                    isRoaming: false
                });
                await simProfile.save();
            }
        }

        // Save behavior samples if available
        if (samples && samples.length > 0) {
            const behaviorSamples = samples.map(sample => ({
                userId: user._id,
                deviceId: device._id,
                touchCoordinates: sample.touchCoordinates,
                pressurePattern: sample.pressurePattern,
                velocityPattern: sample.velocityPattern,
                accelerometer: sample.accelerometer,
                gyroscope: sample.gyroscope
            }));
            await BehaviorSample.insertMany(behaviorSamples);
        }

        // Save sensor data if available
        if (accelerometerData.length > 0 || gyroscopeData.length > 0) {
            const sensorEvent = new SessionEvent({
                userId: user._id,
                deviceId: device._id,
                eventType: "SENSOR_DATA",
                eventData: {
                    accelerometer: accelerometerData,
                    gyroscope: gyroscopeData
                }
            });
            await sensorEvent.save();
        }

        res.status(201).json({
            success: true,
            userId: user._id,
            message: "Enrollment successful"
        });
    } catch (error) {
        console.error('Enroll error:', error);
        res.status(500).json({
            success: false,
            error: error.message || "Unknown error occurred"
        });
    }
});

module.exports = router;