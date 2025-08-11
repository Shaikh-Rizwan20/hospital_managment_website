var express = require("express");
var router = express.Router()
var mysql =require("mysql");
var util = require("util");
var exe = require("./../connection");

var app = express();
router.get("/",function(req,res){
    res.render("user/index.ejs");
});
router.get("/home",function(req,res){
    res.render("user/home.ejs");
});
router.get("/service",function(req,res){
res.render("user/services.ejs");
});
router.get("/contact",function(req,res){
    res.render("user/contact.ejs");
});
router.get("/blogs",function(req,res){
    res.render("user/blogs.ejs");
});
router.get("/appointment",function(req,res){
    res.render("user/book_appointment.ejs");
});
router.post("/submit_appointment", async function(req,res){
    var d= req.body;
var sql= `INSERT INTO book_appointment(patient_name,contact_number,email,doctor,appointment_date,appointment_time,reason,gender) VALUES ('${d.patient_name}','${d.contact_number}','${d.email}','${d.doctor}','${d.appointment_date}','${d.appointment_time}','${d.reason}','${d.gender}')`;
var data =  await exe (sql);
    res.redirect("/");
});
// doctor time table
router.get("/time_table", async function(req,res){
    var d = req.body;
    var sql =`SELECT * FROM avaibility`;
    var data = await exe(sql);
    var obj = {"d_avaibility":data};
    res.render("user/time_table.ejs",obj);
});
router.get("/doctors_filed",function(req,res){
    res.render("user/doctors_filed.ejs");
})




module.exports = router;


//CREATE TABLE book_appointment(appointment_id INT PRIMARY KEY AUTO_INCREMENT,patient_name VARCHAR(100),contact_number VARCHAR(100),email VARCHAR(100),doctor VARCHAR(100), appointment_date DATE,appointment_ time TIME,reason VARCHAR(100),gender VARCHAR(15))
