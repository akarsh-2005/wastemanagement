'use server';

/**
 * @fileOverview A garbage image verification AI agent.
 *
 * - verifyGarbageImage - A function that verifies if an image contains garbage.
 * - VerifyGarbageImageInput - The input type for the verifyGarbageImage function.
 * - VerifyGarbageImageOutput - The return type for the verifyGarbageImage function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VerifyGarbageImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      'A photo to verify, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'      
    ),
});
export type VerifyGarbageImageInput = z.infer<typeof VerifyGarbageImageInputSchema>;

const VerifyGarbageImageOutputSchema = z.object({
  containsGarbage: z
    .boolean()
    .describe('Whether or not the image contains garbage.'),
  confidence: z
    .number()
    .describe('The confidence level of the verification (0-1).'),
});
export type VerifyGarbageImageOutput = z.infer<typeof VerifyGarbageImageOutputSchema>;

export async function verifyGarbageImage(
  input: VerifyGarbageImageInput
): Promise<VerifyGarbageImageOutput> {
  return verifyGarbageImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'verifyGarbageImagePrompt',
  input: {schema: VerifyGarbageImageInputSchema},
  output: {schema: VerifyGarbageImageOutputSchema},
  prompt: `You are an AI expert in image recognition.  You will analyze the image provided to determine if it contains garbage, trash, refuse, or waste.

  You will return a boolean value indicating whether garbage is present, and a confidence score (0-1) indicating your certainty.

  Here is the image to analyze: {{media url=photoDataUri}}`,
});

const verifyGarbageImageFlow = ai.defineFlow(
  {
    name: 'verifyGarbageImageFlow',
    inputSchema: VerifyGarbageImageInputSchema,
    outputSchema: VerifyGarbageImageOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
