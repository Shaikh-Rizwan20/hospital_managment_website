var mysql = require("mysql");
var util = require("util");

var conn = mysql.createConnection({
    "host":"localhost",
    "user":"root",
    "password":"",
    "database":"hospital_website"
});
var exe = util.promisify(conn.query).bind(conn);
module.exports = exe;