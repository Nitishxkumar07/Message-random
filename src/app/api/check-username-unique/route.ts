import { dbConnect } from "@/lib/dbConnect";
import UserModel from "@/model/User";
import { UsernameValidation } from "@/schemas/signUpSchema";
import { NextRequest } from "next/server";
import { unstable_rethrow } from "next/navigation";
import { z } from "zod";

const UsernameQuerySchema = z.object({
    username: UsernameValidation
});

export async function GET(request: NextRequest) {
    try {
        // Read query params BEFORE dbConnect() so Next.js bails out of prerendering
        // immediately during `next build` without connecting to MongoDB
        const searchParams = request.nextUrl.searchParams;
        const queryParam = {
            username: searchParams.get("username")
        };

        const result = UsernameQuerySchema.safeParse(queryParam);
        if (!result.success) {
            const usernameErrors = result.error.format().username?._errors || [];
            return Response.json(
                {
                    success: false,
                    message:
                        usernameErrors?.length > 0
                            ? usernameErrors.join(", ")
                            : "Invalid query parameter"
                },
                { status: 400 }
            );
        }

        const { username } = result.data;

        // Only connect to MongoDB once we have a valid incoming request & username
        await dbConnect();

        const existingVerifiedUser = await UserModel.findOne({
            username,
            isVerified: true
        });

        if (existingVerifiedUser) {
            return Response.json(
                {
                    success: false,
                    message: "Username is already taken"
                },
                { status: 400 }
            );
        }

        return Response.json(
            {
                success: true,
                message: "Username is available"
            },
            { status: 200 }
        );
    } catch (error) {
        // Let Next.js handle its own prerender bailout without logging an error
        unstable_rethrow(error);

        console.error("Error checking username:", error);
        return Response.json(
            {
                success: false,
                message: "Error checking username"
            },
            { status: 500 }
        );
    }
}