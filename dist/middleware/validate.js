"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = validate;
function validate(schema, part = 'body') {
    return (req, _res, next) => {
        const parsed = schema.parse(req[part]);
        req[part] = parsed;
        next();
    };
}
//# sourceMappingURL=validate.js.map