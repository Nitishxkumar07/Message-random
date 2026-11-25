'use client'
import { VerifySchema } from '@/schemas/verifySchema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { toast } from '@/components/ui/toast'
import axios, { AxiosError } from 'axios'
import { ApiResponse } from '@/types/Apiresponse'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

type formValue = z.infer<typeof VerifySchema>

const VerifyForm = ({ username }: { username: string }) => {
    const router = useRouter()

    const form = useForm<formValue>({
        resolver: zodResolver(VerifySchema),
        defaultValues: { code: '' },
    })

    const onSubmit = async (data: formValue) => {
        try {
            const response = await axios.post(`/api/verify-code`, {
                username,
                code: data.code,
            })
            toast.add({
                title: 'Success',
                description: response.data.message,
            })
            router.replace('/sign-in')
        } catch (error) {
            const axiosError = error as AxiosError<ApiResponse>
            toast.add({
                title: 'Verification failed',
                description:
                    axiosError.response?.data.message ?? 'Something went wrong',
            })
        }
    }

    return (
        <div>
            <h1>Verify Your Account</h1>
            <p>Enter the verification code sent to your email</p>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <FieldGroup>
                    <Controller
                        control={form.control}
                        name="code"
                        render={({ field, fieldState }) => (
                            <Field data-invalid={fieldState.invalid}>
                                <FieldLabel htmlFor="code">Verification Code</FieldLabel>
                                <Input
                                    {...field}
                                    id="code"
                                    placeholder="Code"
                                    aria-invalid={fieldState.invalid}
                                />
                                {fieldState.invalid && (
                                    <FieldError errors={[fieldState.error]} />
                                )}
                            </Field>
                        )}
                    />
                    <Button type="submit">Submit</Button>
                </FieldGroup>
            </form>
        </div>
    )
}

export default VerifyForm