"use server";

import {
  verifyGarbageImage,
  type VerifyGarbageImageInput,
} from '@/ai/flows/verify-garbage-image';
import { z } from 'zod';
import { db } from '@/lib/firebase-admin';
import { FieldValue } from 'firebase-admin/firestore';
import { storage as adminStorage } from 'firebase-admin';

const imageVerificationSchema = z
  .string()
  .refine(
    (s) => s.startsWith('data:image/'),
    'Input must be a data URI for an image.'
  );

export async function handleImageVerification(photoDataUri: string) {
  try {
    const validatedInput = imageVerificationSchema.parse(photoDataUri);
    const input: VerifyGarbageImageInput = { photoDataUri: validatedInput };

    const result = await verifyGarbageImage(input);

    if (result.confidence < 0.6) {
      return {
        success: true,
        data: { ...result, containsGarbage: false },
        message: 'AI confidence too low. Please provide a clearer image.',
      };
    }

    return { success: true, data: result, photoDataUri: validatedInput };
  } catch (error) {
    console.error('Verification action failed:', error);
    if (error instanceof z.ZodError) {
      return { success: false, error: 'Invalid input format.' };
    }
    return {
      success: false,
      error: 'An unexpected error occurred during image verification.',
    };
  }
}

const reportSubmissionSchema = z.object({
  imageDataUri: z.string().refine((s) => s.startsWith('data:image/')),
  location: z.object({ lat: z.number(), lng: z.number() }).nullable(),
  address: z.string().optional(),
  phone: z.string().optional(),
});

export async function submitReport(formData: unknown) {
    try {
        const validatedData = reportSubmissionSchema.parse(formData);

        const { imageDataUri, ...reportData } = validatedData;
        
        const fileBuffer = Buffer.from(imageDataUri.split(',')[1], 'base64');
        const mimeType = imageDataUri.split(';')[0].split(':')[1];
        const fileExtension = mimeType.split('/')[1];
        const fileName = `reports/${Date.now()}.${fileExtension}`;

        const bucket = adminStorage().bucket();
        const file = bucket.file(fileName);
        
        await file.save(fileBuffer, {
            metadata: { contentType: mimeType }
        });

        const [publicUrl] = await file.getSignedUrl({
            action: 'read',
            expires: '03-09-2491'
        });

        const newReport = {
            ...reportData,
            imageURL: publicUrl,
            status: 'Submitted',
            timestamp: FieldValue.serverTimestamp(),
        };

        const docRef = await db.collection('reports').add(newReport);
        
        return { success: true, id: docRef.id };

    } catch (error) {
        console.error("Error submitting report:", error);
        if (error instanceof z.ZodError) {
            return { success: false, error: 'Invalid data format.' };
        }
        return { success: false, error: 'An unexpected error occurred.' };
    }
}
