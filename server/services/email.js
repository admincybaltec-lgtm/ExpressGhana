const nodemailer = require('nodemailer');

function createTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    return nodemailer.createTransport({
      host,
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: parseInt(process.env.SMTP_PORT) === 465,
      auth: { user, pass }
    });
  }

  return {
    sendMail: async () => {
      throw new Error('SMTP is not configured; email was not sent.');
    },
  };
}

const transporter = createTransporter();
const FROM_EMAIL = process.env.FROM_EMAIL || 'noreply@expressghana.com';
const FROM_NAME = process.env.FROM_NAME || 'Express Ghana';
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'info.exportghana@gmail.com';

async function sendMail({ to, subject, html, text }) {
  const mailOptions = {
    from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
    to,
    bcc: ADMIN_EMAIL,
    subject,
    text,
    html
  };
  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`[EMAIL] ${subject} -> ${to} (bcc: ${ADMIN_EMAIL})`, info.messageId);
    return info;
  } catch (err) {
    console.error('[EMAIL ERROR]', err.message);
    throw err;
  }
}

function flightBookingEmail({ userName, booking, flight, bookingUrl }) {
  return {
    subject: `Flight Booking Confirmed - ${booking.booking_reference}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"><style>
        body{font-family:sans-serif;line-height:1.6;color:#333;}
        .container{max-width:600px;margin:0 auto;padding:20px;border:1px solid #e5e7eb;border-radius:8px;background:#fff;}
        .header{background:linear-gradient(135deg,#6366f1,#a855f7);color:#fff;padding:24px;border-radius:8px 8px 0 0;text-align:center;}
        .header h1{margin:0;font-size:24px;}
        .body{padding:24px;}
        .details{background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:16px;margin:20px 0;}
        .detail-row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0;}
        .detail-row:last-child{border-bottom:none;}
        .label{color:#64748b;font-size:14px;}
        .value{font-weight:600;color:#1e293b;}
        .button{display:inline-block;background:#6366f1;color:#fff;padding:12px 24px;text-decoration:none;border-radius:6px;font-weight:600;margin-top:16px;}
        .footer{margin-top:24px;padding-top:16px;border-top:1px solid #e2e8f0;color:#64748b;font-size:12px;}
      </style></head>
      <body>
        <div class="container">
          <div class="header"><h1>Express Ghana</h1></div>
          <div class="body">
            <h2>Flight Booking Confirmed</h2>
            <p>Hi ${userName},</p>
            <p>Your flight booking has been confirmed. Here are your details:</p>
            <div class="details">
              <div class="detail-row"><span class="label">Reference</span><span class="value">${booking.booking_reference}</span></div>
              <div class="detail-row"><span class="label">Flight</span><span class="value">${flight.flight_number} - ${flight.airline}</span></div>
              <div class="detail-row"><span class="label">Route</span><span class="value">${flight.origin} &rarr; ${flight.destination}</span></div>
              <div class="detail-row"><span class="label">Date</span><span class="value">${flight.departure_date} ${flight.departure_time}</span></div>
              <div class="detail-row"><span class="label">Passenger</span><span class="value">${booking.passenger_name}</span></div>
              <div class="detail-row"><span class="label">Total</span><span class="value">$${flight.price} ${flight.currency}</span></div>
            </div>
            ${flight.booking_url ? `<a href="${flight.booking_url}" class="button">View Booking</a>` : ''}
            <div class="footer">Thank you for flying with Express Ghana.</div>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Flight Booking Confirmed. Reference: ${booking.booking_reference}. Flight: ${flight.flight_number} ${flight.origin} -> ${flight.destination} on ${flight.departure_date}. Total: $${flight.price} ${flight.currency}.`
  };
}

function jetBookingEmail({ userName, booking, jet, bookingUrl }) {
  return {
    subject: `Private Jet Charter Request Received - ${booking.booking_reference}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"><style>
        body{font-family:sans-serif;line-height:1.6;color:#333;}
        .container{max-width:600px;margin:0 auto;padding:20px;border:1px solid #e5e7eb;border-radius:8px;background:#fff;}
        .header{background:linear-gradient(135deg,#7c3aed,#a855f7);color:#fff;padding:24px;border-radius:8px 8px 0 0;text-align:center;}
        .header h1{margin:0;font-size:24px;}
        .body{padding:24px;}
        .details{background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:16px;margin:20px 0;}
        .detail-row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0;}
        .detail-row:last-child{border-bottom:none;}
        .label{color:#64748b;font-size:14px;}
        .value{font-weight:600;color:#1e293b;}
        .footer{margin-top:24px;padding-top:16px;border-top:1px solid #e2e8f0;color:#64748b;font-size:12px;}
      </style></head>
      <body>
        <div class="container">
          <div class="header"><h1>Express Ghana</h1></div>
          <div class="body">
            <h2>Private Jet Charter Request Received</h2>
            <p>Hi ${userName},</p>
            <p>We received your charter request. The aircraft and schedule must be confirmed by our team:</p>
            <div class="details">
              <div class="detail-row"><span class="label">Reference</span><span class="value">${booking.booking_reference}</span></div>
              <div class="detail-row"><span class="label">Aircraft</span><span class="value">${jet.model} (${jet.registration})</span></div>
              <div class="detail-row"><span class="label">Route</span><span class="value">${booking.pickup_location} &rarr; ${booking.dropoff_location}</span></div>
              <div class="detail-row"><span class="label">Departure</span><span class="value">${booking.departure_date} ${booking.departure_time}</span></div>
              <div class="detail-row"><span class="label">Passengers</span><span class="value">${booking.passenger_count}</span></div>
              <div class="detail-row"><span class="label">Cabin preference</span><span class="value">${booking.cabin_preference || 'economy'}</span></div>
              <div class="detail-row"><span class="label">Estimated amount</span><span class="value">${booking.total_price} ${booking.currency} (subject to confirmation)</span></div>
            </div>
            <div class="footer">Thank you for choosing Express Ghana. Your selected cabin preference is a request and is not guaranteed until confirmed.</div>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Private Jet Charter Request Received. Reference: ${booking.booking_reference}. Aircraft: ${jet.model}. Route: ${booking.pickup_location} -> ${booking.dropoff_location}. Cabin preference: ${booking.cabin_preference || 'economy'}. Estimated amount: ${booking.total_price} ${booking.currency}, subject to confirmation.`
  };
}

function pickupEmail({ userName, booking }) {
  return {
    subject: `Airport Pickup Confirmed - ${booking.booking_reference}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"><style>
        body{font-family:sans-serif;line-height:1.6;color:#333;}
        .container{max-width:600px;margin:0 auto;padding:20px;border:1px solid #e5e7eb;border-radius:8px;background:#fff;}
        .header{background:linear-gradient(135deg,#059669,#10b981);color:#fff;padding:24px;border-radius:8px 8px 0 0;text-align:center;}
        .header h1{margin:0;font-size:24px;}
        .body{padding:24px;}
        .details{background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:16px;margin:20px 0;}
        .detail-row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0;}
        .detail-row:last-child{border-bottom:none;}
        .label{color:#64748b;font-size:14px;}
        .value{font-weight:600;color:#1e293b;}
        .footer{margin-top:24px;padding-top:16px;border-top:1px solid #e2e8f0;color:#64748b;font-size:12px;}
      </style></head>
      <body>
        <div class="container">
          <div class="header"><h1>Express Ghana</h1></div>
          <div class="body">
            <h2>Airport Pickup Confirmed</h2>
            <p>Hi ${userName},</p>
            <p>Your airport pickup has been confirmed:</p>
            <div class="details">
              <div class="detail-row"><span class="label">Reference</span><span class="value">${booking.booking_reference}</span></div>
              <div class="detail-row"><span class="label">From</span><span class="value">${booking.pickup_location}</span></div>
              <div class="detail-row"><span class="label">To</span><span class="value">${booking.dropoff_location}</span></div>
              <div class="detail-row"><span class="label">Date/Time</span><span class="value">${booking.pickup_date} ${booking.pickup_time}</span></div>
              <div class="detail-row"><span class="label">Vehicle</span><span class="value">${booking.vehicle_type}</span></div>
              <div class="detail-row"><span class="label">Passengers</span><span class="value">${booking.passenger_count}</span></div>
              <div class="detail-row"><span class="label">Total</span><span class="value">$${booking.total_price} ${booking.currency}</span></div>
            </div>
            <div class="footer">Thank you for using Express Ghana.</div>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Airport Pickup Confirmed. Reference: ${booking.booking_reference}. From: ${booking.pickup_location} To: ${booking.dropoff_location}. Date: ${booking.pickup_date} ${booking.pickup_time}. Total: $${booking.total_price} ${booking.currency}.`
  };
}

function freightEmail({ userName, booking, bookingUrl }) {
  return {
    subject: `Freight Booking Confirmed - ${booking.booking_reference}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"><style>
        body{font-family:sans-serif;line-height:1.6;color:#333;}
        .container{max-width:600px;margin:0 auto;padding:20px;border:1px solid #e5e7eb;border-radius:8px;background:#fff;}
        .header{background:linear-gradient(135deg,#059669,#10b981);color:#fff;padding:24px;border-radius:8px 8px 0 0;text-align:center;}
        .header h1{margin:0;font-size:24px;}
        .body{padding:24px;}
        .details{background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:16px;margin:20px 0;}
        .detail-row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0;}
        .detail-row:last-child{border-bottom:none;}
        .label{color:#64748b;font-size:14px;}
        .value{font-weight:600;color:#1e293b;}
        .footer{margin-top:24px;padding-top:16px;border-top:1px solid #e2e8f0;color:#64748b;font-size:12px;}
      </style></head>
      <body>
        <div class="container">
          <div class="header"><h1>Express Ghana</h1></div>
          <div class="body">
            <h2>Freight Booking Confirmed</h2>
            <p>Hi ${userName},</p>
            <p>Your freight booking has been confirmed:</p>
            <div class="details">
              <div class="detail-row"><span class="label">Reference</span><span class="value">${booking.booking_reference}</span></div>
              <div class="detail-row"><span class="label">Service Type</span><span class="value">${booking.service_type}</span></div>
              <div class="detail-row"><span class="label">Cargo Type</span><span class="value">${booking.cargo_type}</span></div>
              <div class="detail-row"><span class="label">Route</span><span class="value">${booking.origin} &rarr; ${booking.destination}</span></div>
              <div class="detail-row"><span class="label">Pickup Date</span><span class="value">${booking.pickup_date}</span></div>
              <div class="detail-row"><span class="label">Weight</span><span class="value">${booking.weight_kg} kg</span></div>
              <div class="detail-row"><span class="label">Total</span><span class="value">$${booking.total_price} ${booking.currency}</span></div>
            </div>
            <div class="footer">Thank you for choosing Express Ghana.</div>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Freight Booking Confirmed. Reference: ${booking.booking_reference}. Service: ${booking.service_type}. Route: ${booking.origin} -> ${booking.destination}. Total: $${booking.total_price} ${booking.currency}.`
  };
}

function helicopterBookingEmail({ userName, booking, helicopter, bookingUrl }) {
  return {
    subject: `Helicopter Booking Confirmed - ${booking.booking_reference}`,
    html: `
      <!DOCTYPE html>
      <html>
      <head><meta charset="utf-8"><style>
        body{font-family:sans-serif;line-height:1.6;color:#333;}
        .container{max-width:600px;margin:0 auto;padding:20px;border:1px solid #e5e7eb;border-radius:8px;background:#fff;}
        .header{background:linear-gradient(135deg,#7c3aed,#a855f7);color:#fff;padding:24px;border-radius:8px 8px 0 0;text-align:center;}
        .header h1{margin:0;font-size:24px;}
        .body{padding:24px;}
        .details{background:#f8fafc;border:1px solid #e2e8f0;border-radius:6px;padding:16px;margin:20px 0;}
        .detail-row{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid #e2e8f0;}
        .detail-row:last-child{border-bottom:none;}
        .label{color:#64748b;font-size:14px;}
        .value{font-weight:600;color:#1e293b;}
        .footer{margin-top:24px;padding-top:16px;border-top:1px solid #e2e8f0;color:#64748b;font-size:12px;}
      </style></head>
      <body>
        <div class="container">
          <div class="header"><h1>Express Ghana</h1></div>
          <div class="body">
            <h2>Helicopter Booking Confirmed</h2>
            <p>Hi ${userName},</p>
            <p>Your helicopter charter has been confirmed:</p>
            <div class="details">
              <div class="detail-row"><span class="label">Reference</span><span class="value">${booking.booking_reference}</span></div>
              <div class="detail-row"><span class="label">Aircraft</span><span class="value">${helicopter.model} (${helicopter.registration})</span></div>
              <div class="detail-row"><span class="label">Route</span><span class="value">${booking.pickup_location} &rarr; ${booking.dropoff_location}</span></div>
              <div class="detail-row"><span class="label">Departure</span><span class="value">${booking.departure_date} ${booking.departure_time}</span></div>
              <div class="detail-row"><span class="label">Passengers</span><span class="value">${booking.passenger_count}</span></div>
              <div class="detail-row"><span class="label">Total</span><span class="value">$${booking.total_price} ${booking.currency}</span></div>
            </div>
            <div class="footer">Thank you for choosing Express Ghana.</div>
          </div>
        </div>
      </body>
      </html>
    `,
    text: `Helicopter Booking Confirmed. Reference: ${booking.booking_reference}. Aircraft: ${helicopter.model}. Route: ${booking.pickup_location} -> ${booking.dropoff_location}. Total: $${booking.total_price} ${booking.currency}.`
  };
}

module.exports = { sendMail, flightBookingEmail, jetBookingEmail, pickupEmail, freightEmail, helicopterBookingEmail, transporter };
