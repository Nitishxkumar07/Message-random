import { transporter } from "@/lib/nodemailer";
import { render } from "@react-email/render";
import { VerificationEmail } from "../../email/VerificationEmail";
import { ApiResponse } from "@/types/Apiresponse";

export async function sendverificationEmail(
    email: string,
    username: string,
    verifyCode: string,
): Promise<ApiResponse> {
    try {
        const emailHtml = await render(
            VerificationEmail({ username, otp: verifyCode })
        );
        const emailText = await render(
            VerificationEmail({ username, otp: verifyCode }),
            { plainText: true }
        );

        await transporter.sendMail({
            from: `"Mystery Message" <${process.env.GMAIL_USER}>`,
            to: email,
            subject: "Mystery Verification Code",
            html: emailHtml,
            text: emailText,
        });

        return { success: true, message: "Verification email sent successfully" };
    } catch (emailError) {
        console.error("Error sending verification email", emailError);
        return { success: false, message: "Failed to send verification email" };
    }
}