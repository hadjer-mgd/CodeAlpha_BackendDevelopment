const Registration = require("../models/registrationModel");

function register(req,res){

    const {

        user_name,
        user_email,
        event_id

    } = req.body;

    if(

        !user_name ||
        !user_email ||
        !event_id

    ){

        return res.status(400).json({

            message:"All fields are required"

        });

    }

    Registration.registerUser(

        user_name,
        user_email,
        event_id

    );

    res.json({

        message:"Registration successful"

    });

}

function getUserRegistrations(req,res){

    const email = req.params.email;
    const registrations = Registration.getRegistrations(email);
    res.json(registrations);

}

function cancelRegistration(req,res){

    const id = req.params.id;

    Registration.deleteRegistration(id);

    res.json({

        message:"Registration cancelled"

    });

}

module.exports={

    register,
    getUserRegistrations,
    cancelRegistration

};