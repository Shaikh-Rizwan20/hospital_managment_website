var express = require("express");
var router = express.Router()
const mysql = require('mysql2/promise');
var bodyparser = require("body-parser");
var util = require("util");
var exe = require("./../connection");
var app = express();
var  nodemailer = require('nodemailer');
var path = require('path');
const pdf = require('html-pdf');
const ejs = require('ejs');


//pdf download routes
router.get('/appointments/download-pdf', async (req, res) => {
    try {
      const mysql = require('mysql2/promise');
      const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'ultras_nodejs'
      });
  
      const [results] = await connection.execute('SELECT * FROM book_appointment');
  
      // Optional: convert date fields to strings to avoid .toISOString errors
      results.forEach(r => {
        r.appointment_date = new Date(r.appointment_date).toISOString().slice(0, 10);
      });
  
      const filePath = path.join(__dirname, '../views/admin/appointment_pdf.ejs');

      const html = await ejs.renderFile(filePath, { details: results });
  
      pdf.create(html, { format: 'A4' }).toStream((err, stream) => {
        if (err) {
          console.error("PDF Error:", err);
          return res.status(500).send('PDF generation failed');
        }
  
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=appointments.pdf');
        stream.pipe(res);
      });
  
      await connection.end();
    } catch (err) {
      console.error("ERROR:", err); // 👈 full stack trace
      res.status(500).send('Internal Server Error');
    }
  });
  
app.use(bodyparser.urlencoded({extended:true}));
router.post("/l_login", async  function(req,res){
    var d = req.body;
    var sql = `SELECT * FROM a_login WHERE email = '${d.email}' AND password = '${d.password}'`;
    var data = await exe(sql);
    if(data.length > 0){

        console.log(data.length);
        res.render("admin/index.ejs")

    }
    else{
        res.send("login failed");

    }
    

});
router.get("/email_send",function(req,res){
    res.render("admin/email.ejs");
})


//email send
router.get('/email-form', (req, res) => {
    res.sendFile(path.join(__dirname, '../views/email.ejs'));
  });
  
  // Handle form submission
  router.post('/send-email', (req, res) => {
    const { to, subject, message } = req.body;
  
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'rizwanshaikh788756@gmail.com',       // Replace with your email
        pass: 'shaikh@123'           // Replace with your app password
      }
    });
  
    const mailOptions = {
      from: 'rizwanshaikh788756@gmail.com',
      to,
      subject,
      text: message
    };
  
    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.log(error);
        res.send('Failed to send email.');
      } else {
        console.log('Email sent: ' + info.response);
        res.send('Email sent successfully!');
      }
    });
});


//login 
router.get("/",function(req,res){
res.render("admin/login_admin.ejs");

});
router.get("/home",function(req,res){
    
    res.redirect("/admin/admin_sing_in.ejs");
})
router.get("/About_hospital",function(req,res){
  res.render("admin/About_hospital.ejs");
});

router.get("/login",function(req,res){
    res.render("admin/login_admin.ejs");
});
//admin sing in
router.get("/admin_sing_in", async function(req,res){
  res.render("admin/admin_sing_in.ejs")
});
//post admin sign in data
router.post("/save_admin", async function(req,res){
  let d = req.body;
  let sql = `INSERT INTO a_login(email ,password) VALUES(?,?)`;
  let data = await exe(sql,[d.email,d.password]);
  res.send(data);
})

// 
router.get("/appointment", async function(req,res){
    let page = parseInt(req.query.page) || 1;
    var limit = 5; // records per page
    var offset = (page -1) * limit;

    // Count total doctors
    var countSql = `SELECT COUNT(*) AS total FROM book_appointment`;
    var countResult = await exe(countSql);
    var total = countResult[0].total;
    var totalPages = Math.ceil(total / limit);

    // Fetch doctors for current page
    var dataSql = `SELECT * FROM book_appointment LIMIT ${limit} OFFSET ${offset}`;
    var data = await exe(dataSql);

    // Send to EJS
    var obj = {
        details: data,
        current: page,
        pages: totalPages
    };
    var name = req.query.name
    var d =req.body;
    // var sql= `SELECT * FROM book_appointment`;
    // var data = await exe (sql);
    // var obj = {"details":data};
       
    res.render("admin/appointment.ejs",obj);
}); 



// delete and update patient


router.get("/delete_patient/:id", async function(req,res){
    var id = req.params.id;
    var sql = `DELETE FROM book_appointment WHERE appointment_id = '${id}'`;
    var data = await exe(sql);
    res.send(data);
});
router.get("/update_patient/:id", async function(req,res){
    var id = req.params.id;
    var sql= `SELECT * FROM book_appointment  WHERE appointment_id = '${id}'`;
    var data = await exe(sql);
    var obj = {"update":data[0]};
    res.render("admin/update_patient.ejs",obj);
});
router.post("/modify_patient", async function(req,res){
    var d = req.body;
    var sql= `UPDATE book_appointment SET patient_name ='${d.patient_name }',contact_number='${d.contact_number}',email='${d.email}',doctor='${d.doctor}',appointment_date='${d.appointment_date}',appointment_time='${d.appointment_time}',reason='${d.reason}',gender='${d.gender}' WHERE appointment_id ='${d.appointment_id}' `;
    var data = await exe(sql);
    res.send(data);

});


router.get("/treatment",function(req,res){
    res.render("admin/treatment.ejs");
 });

 router.post("/add_treatment", async function(req, res) {
    var d = req.body;  

    
    var sql = `INSERT INTO treatments (
        treatment_name, treatment_type, treatment_description, treatment_duration, treatment_cost, 
        insurance_coverage, age_group, gender, assigned_doctor, specialization, available_from, 
        available_to, location, notes
    ) 
    VALUES (
        '${d.treatment_name}', '${d.treatment_type}', '${d.treatment_description}', '${d.treatment_duration}', 
        '${d.treatment_cost}', '${d.insurance_coverage}', '${d.age_group}', '${d.gender}', 
        '${d.assigned_doctor}', '${d.specialization}', '${d.available_from}', '${d.available_to}', 
        '${d.location}', '${d.notes}'
    );`
    ;

    // Example of calling your database execution function (use proper async method to execute the query)
     var data = await exe(sql);

    res.send(req.body);  
});



router.get("/doctors", async function(req, res) {
    let page = parseInt(req.query.page) || 1;
    var limit = 5; // records per page
    var offset = (page -1) * limit;

    // Count total doctors
    var countSql = `SELECT COUNT(*) AS total FROM a_doctor`;
    var countResult = await exe(countSql);
    var total = countResult[0].total;
    var totalPages = Math.ceil(total / limit);

    // Fetch doctors for current page
    var dataSql = `SELECT * FROM a_doctor LIMIT ${limit} OFFSET ${offset}`;
    var data = await exe(dataSql);

    // Send to EJS
    var obj = {
        doctors_info: data,
        current: page,
        pages: totalPages
    };

    res.render("admin/doctors.ejs", obj);
});

router.get('/doctors/download-pdf', async (req, res) => {
    try {
      // Create a DB connection
      const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'ultras_nodejs'
      });
  
      // Fetch data
      const [results] = await connection.execute('SELECT * FROM a_doctor');
  
      // Format date fields (if any)
      results.forEach(doctor => {
        if (doctor.appointment_date) {
          // Format date field properly (assuming you have an appointment_date column)
          doctor.appointment_date = new Date(doctor.appointment_date).toLocaleDateString();
        }
      });
  
      // Render EJS template
      const filePath = path.join(__dirname, '../views/admin/doctors_pdf.ejs');
      const html = await ejs.renderFile(filePath, { doctors_info: results });
  
      // Create PDF
      pdf.create(html, { format: 'A4' }).toStream((err, stream) => {
        if (err) {
          console.error('PDF error:', err);
          return res.status(500).send('PDF generation failed');
        }
  
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=doctors.pdf');
        stream.pipe(res);
      });
  
      await connection.end();
    } catch (err) {
      console.error('ERROR:', err);
      res.status(500).send('Internal Server Error');
    }
  });
  



//delet and upadte doctor
router.get("/delete_doctor/:id", async function(req,res){
    var id = req.params.id ;
    var sql =`DELETE  FROM a_doctor WHERE doctor_id = '${id}'`;
    var data = await exe (sql);
    res.redirect("/admin/doctors");
})
router.get("/create_doctors",function(req,res){

    res.render("admin/create_doctor.ejs");
});
router.get("/update_doctor/:id", async function(req,res){
var id =req.params.id;
var sql = `SELECT * FROM a_doctor WHERE doctor_id = '${id}'`;
var data = await exe(sql)
var obj = {"u_doctor":data[0]};
    res.render("admin/update_doctor.ejs",obj);
}); 
router.post ("/update_d", async function(req,res){
    var d = req.body;
    var sql = `UPDATE a_doctor SET  
    first_name = '${d.first_name}', 
    last_name = '${d.last_name}', 
    age = '${d.age}', 
    email = '${d.email}', 
    mobile = '${d.mobile}', 
    marital_status = '${d.marital_status}', 
    designation = '${d.designation}', 
    qualification = '${d.qualification}', 
    blood_group ='${d.blood_group}',
    city = '${d.city}',
    state = '${d.state}', 
    country = '${d.country}' WHERE doctor_id = '${d.doctor_id}'

`;

var data = await exe(sql);
console.log(data.docotr_id);
res.redirect("/admin/doctors");
});

router.post("/save_doctor", async function(req,res){
var d = req.body;
 var sql = `INSERT INTO a_doctor(
    first_name, last_name, age, email, mobile, marital_status, designation, qualification, country, state, city
) 
VALUES(
    '${d.first_name}', '${d.last_name}', '${d.age}', '${d.email}', '${d.mobile}', '${d.marital_status}', 
    '${d.designation}', '${d.qualification}', '${d.country}', '${d.state}', '${d.city}'
)`;

var data = await exe(sql)
res.redirect("/admin/doctors");
});

// register
router.get("/register",function(req,res){
    res.render("admin/register.ejs");
});
//SIGN IN AND LOGIN
router.post("/save_admin", async function(req,res){
    var d = req.body;
    var sql = `INSERT INTO a_login(email,password,confirm_password) VALUES ('${d.email}','${d.password}','${d.confirm_password}')`;
    var data = await exe(sql);
    res.redirect("/admin/register");

});
router.post("/admin_l", async function(req,res){
    var d = req.body;
    var sql = `SELECT * FROM a_login WHERE email ='${d.email}' AND '${d.password}'`;
    var data = await exe(sql);
    console.log(data);
    if(data.length > 0){

        res.redirect("/admin/");
    }
    else{
        res.send("login failed")
    }
});

//departments
router.get("/departments", async function(req,res){
    var d = req.body;
    let page = parseInt(req.query.page) || 1;
    var limit = 5; // records per page
    var offset = (page -1) * limit;

    // Count total doctors
    var countSql = `SELECT COUNT(*) AS total FROM departments`;
    var countResult = await exe(countSql);
    var total = countResult[0].total;
    var totalPages = Math.ceil(total / limit);

    // Fetch doctors for current page
    var dataSql = `SELECT * FROM departments LIMIT ${limit} OFFSET ${offset}`;
    var data = await exe(dataSql);

    // Send to EJS
    var obj = {
        details: data,
        current: page,
        pages: totalPages
    };



    // var sql =`SELECT * FROM departments`;
    // var data = await exe(sql);
    // var obj = {"details":data};

    res.render("admin/departments.ejs",obj)
});
//pdf route
router.get('/departments/download-pdf', async function (req, res){
    try {
      const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'ultras_nodejs'
      });
  
      const [results] = await connection.execute('SELECT * FROM departments');
  
      const filePath = path.join(__dirname, '../views/admin/department_pdf.ejs');
  
      const html = await ejs.renderFile(filePath, { details: results });
  
      pdf.create(html, { format: 'A4' }).toStream((err, stream) => {
        if (err) {
          console.error("PDF Error:", err);
          return res.status(500).send('PDF generation failed');
        }
  
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', 'attachment; filename=departments.pdf');
        stream.pipe(res)
      });
  
      await connection.end();
    } catch (err) {
      console.error("ERROR:", err);
      res.status(500).send('Internal Server Error');
    }
  });
  



router.get("/create_deparments", async function(req,res){
   
        res.render("admin/create_deparments.ejs");
});
router.post("/create_d", async function(req,res){
    var d= req.body;
    var sql=`INSERT INTO departments(department_name,department_head) VALUES('${d.department_name}','${d.department_head}')`;
    var data = await exe(sql);
    res.redirect("/admin/departments");

});
router.get("/delete_department/:id", async function(req,res){
    var id =req.params.id;
    var sql =`DELETE FROM departments WHERE department_id = '${id}'`;
    var data = await exe(sql);
    res.redirect("/admin/departments");
});
router.get("/update_department/:id", async function(req,res){
    var id= req.params.id;
    var sql = `SELECT * FROM departments WHERE department_id ='${id}'`;
    var data = await exe(sql);
    var obj = {"d_details":data[0]};
    res.render("admin/upadte_department.ejs",obj);
});
router.post("/update_d",async function(req,res){
    var d = req.body;
    var sql = `UPDATE departments SET department_name='${d.department_name}',department_head='${d.department_head}' WHERE department_id  ='${d.department_id  }'`;
    var data = await exe(sql);
    console.log(data);
    res.redirect("/admin/department");
});


// router.get("/delete_doctor/:id", async function(req,res){
//     var id = req.params.id;
//     var sql= `DELETE FROM a_doctor WHERE doctor_id='${id}'`;
//     var data= await exe(sql);

// })

// doctor avaibility
router.get("/avaibility",function(req,res){
    res.render("admin/doctor_avaibility.ejs");
    
});
router.post("/submit", async function(req,res){
    var d = req.body;
    var sql =`INSERT INTO avaibility(doctor_name,monday,tuesday ,wednesday ,thursday ,friday ,saturday) VALUES('${d.doctor_name}','${d.monday}','${d.tuesday}','${d.wednesday}','${d.thursday}','${d.friday}','${d.saturday}')`;
    var data = await exe(sql);
    res.send(data);
});
module.exports = router;
// CREATE TABLE avaibility(avaibility_id INT PRIMARY KEY AUTO_INCEMENT, doctor_name VARCHAR(100),monday TIME,tuesday TIME,wednesday TIME, thursday TIME, friday TIME, saturday TIME)

// CREATE TABLE departments (department_id INT PRIMARY KEY AUOT_INCREMENT, department_name VARCHAR(100),department_head VARCHAR(100)) 