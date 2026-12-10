import "server-only";

export async function sendOtpEmail(recipient: string, code: string)
{
  try{

    const response = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
      method: "POST",
      headers: {
        "api-key": process.env.BREVO_API_KEY!,
        "Content-Type": "application/json",
        "accept": "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: "Nataalmo",
          email: process.env.BREVO_SENDER_EMAIL,
        },
        to: [{ email: recipient }],
        subject: "Verify your login",
        textContent: `Your verification code is ${code}. It expires in 5 minutes.`,
        htmlContent: `
          <h2>Verify your login</h2>
          <p>Your verification code is:</p>
          <h1>${code}</h1>
          <p>This code expires in 5 minutes.</p>
        `,
      }),
    }
  );
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Email sending failed: ${error}`);
  }
}
catch(error){
  throw error;
}
}


export async function sendOtpverifyEmail(recipient: string, code: string)
{
  try{

    const response = await fetch(
      "https://api.brevo.com/v3/smtp/email",
      {
      method: "POST",
      headers: {
        "api-key": process.env.BREVO_API_KEY!,
        "Content-Type": "application/json",
        "accept": "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: "Nataalmo",
          email: process.env.BREVO_SENDER_EMAIL,
        },
        to: [{ email: recipient }],
        subject: "Verify your Email",
        textContent: `Your verification code is ${code}. It expires in 5 minutes.`,
        htmlContent: `
          <h2>Verify your Email</h2>
          <p>Your verification code is:</p>
          <h1>${code}</h1>
          <p>This code expires in 5 minutes.</p>
        `,
      }),
    }
  );
  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Email sending failed: ${error}`);
  }
}
catch(error){
  throw error;
}
}