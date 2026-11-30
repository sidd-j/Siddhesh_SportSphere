import { z } from "zod";

/** Shared by the contact form and its client-side validation. */
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(80, "That name is a bit long."),
  email: z.email("Please enter a valid email address.").trim().max(160),
  subject: z.string().trim().min(3, "Add a short subject.").max(120, "Keep the subject under 120 characters."),
  message: z
    .string()
    .trim()
    .min(20, "Tell me a little more — at least 20 characters.")
    .max(4000, "Please keep it under 4000 characters."),
  // Honeypot: real users never see or fill this field.
  company: z.string().max(200).optional(),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type ContactField = Exclude<keyof ContactInput, "company">;
