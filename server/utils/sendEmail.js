const mailgun = require("mailgun-js");

// สร้าง instance ของ Mailgun
const mg = mailgun({
    apiKey: process.env.MAILGUN_API_KEY,     // ใส่ Mailgun API Key
    domain: process.env.MAILGUN_DOMAIN       // ใส่ Domain ของคุณ
});

const sendOTPEmail = async (email, otp) => {
    const data = {
        from: `Your App <noreply@${process.env.MAILGUN_DOMAIN}>`,
        to: email,
        subject: "รหัส OTP สำหรับสมัครสมาชิก",
        text: `รหัส OTP ของคุณคือ ${otp}. ใช้งานได้ 5 นาที.`,
        html: `<p>รหัส OTP ของคุณคือ <b>${otp}</b>. ใช้งานได้ 5 นาที.</p>`,
    };

    return new Promise((resolve, reject) => {
        mg.messages().send(data, (error, body) => {
            if (error) {
                console.error("Mailgun Error:", error);
                return reject(error);
            }
            console.log("Mailgun Response:", body);
            resolve(body);
        });
    });
};

module.exports = sendOTPEmail;
