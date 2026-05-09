const Joi = require('joi');

const patchValidator = (req, res, next) =>{
    const schema = Joi.object({
        completed: Joi.boolean().default(false)
    });

    const {error} = schema.validate(req.body);
    if (error) {
        res.status(400).json({error: "invalid response"})
    }

    next();
};

module.exports = patchValidator