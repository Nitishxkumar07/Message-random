'use client'
import { Suspense } from 'react'
import { VerifySchema } from '@/schemas/verifySchema'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRouter, useParams } from 'next/navigation'
import { Controller, useForm } from 'react-hook-form'
import * as z from 'zod'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { toast } from '@/components/ui/toast'
import axios, { AxiosError } from 'axios'
import { ApiResponse } from '@/types/Apiresponse'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

type formValue = z.infer<typeof VerifySchema>

const VerifyFormContent = () => {
    const router = useRouter()

    const params = useParams<{ username: string }>()
    const form = useForm<formValue>({
        resolver: zodResolver(VerifySchema),
        defaultValues: { code: '' },
    })

    const onSubmit = async (data: formValue) => {
        try {
            const response = await axios.post(`/api/verify-code`, {
                username: decodeURIComponent(params.username),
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
        <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12 dark:bg-zinc-950">
            <div className="w-full max-w-md space-y-6 rounded-xl border border-gray-200 bg-white p-8 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
                <div className="space-y-2 text-center">
                    <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                        Verify Your Account
                    </h1>
                    <p className="text-sm text-gray-500 dark:text-zinc-400">
                        Enter the verification code sent to your email
                    </p>
                </div>

                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FieldGroup className="space-y-4">
                        <Controller
                            control={form.control}
                            name="code"
                            render={({ field, fieldState }) => (
                                <Field data-invalid={fieldState.invalid} className="space-y-2">
                                    <FieldLabel
                                        htmlFor="code"
                                        className="text-sm font-medium text-gray-700 dark:text-zinc-300"
                                    >
                                        Verification Code
                                    </FieldLabel>
                                    <Input
                                        {...field}
                                        id="code"
                                        placeholder="Code"
                                        aria-invalid={fieldState.invalid}
                                        className="text-center text-lg tracking-widest"
                                    />
                                    {fieldState.invalid && (
                                        <FieldError errors={[fieldState.error]} />
                                    )}
                                </Field>
                            )}
                        />
                        <Button type="submit" className="w-full">
                            Submit
                        </Button>
                    </FieldGroup>
                </form>
            </div>
        </div>
    )
}

const VerifyForm = () => {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-zinc-950">
                    <p className="text-sm text-gray-500 dark:text-zinc-400">Loading...</p>
                </div>
            }
        >
            <VerifyFormContent />
        </Suspense>
    )
}

export default VerifyForm