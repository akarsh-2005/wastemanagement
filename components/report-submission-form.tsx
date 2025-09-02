"use client";

import { useState, useEffect, useRef } from 'react';
import { Camera, MapPin, Loader2, CheckCircle, XCircle, Upload, Phone } from 'lucide-react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { handleImageVerification } from '@/app/actions';

type FormState =
  | 'idle'
  | 'fetchingLocation'
  | 'awaitingPhoto'
  | 'verifying'
  | 'verified'
  | 'verificationFailed'
  | 'submitting';

type Location = {
  lat: number;
  lng: number;
} | null;

interface ReportSubmissionFormProps {
  onReportSubmit: (report: {
    imageDataUri: string;
    location: Location;
    address: string;
    phone: string;
  }) => void;
}

export function ReportSubmissionForm({ onReportSubmit }: ReportSubmissionFormProps) {
  const [location, setLocation] = useState<Location>(null);
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [photo, setPhoto] = useState<{ preview: string; dataUri: string | null }>({ preview: '', dataUri: null });
  const [formState, setFormState] = useState<FormState>('idle');
  const [locationError, setLocationError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    setFormState('fetchingLocation');
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
          setFormState('awaitingPhoto');
        },
        (error) => {
          setLocationError('Could not get location. Please enable location services or enter an address manually.');
          setFormState('awaitingPhoto'); // Still allow submission without location
          toast({ variant: 'destructive', title: 'Location Error', description: 'Could not get location. You can still submit a report by entering an address.' });
        }
      );
    } else {
      setLocationError('Geolocation is not supported by this browser.');
      setFormState('awaitingPhoto');
      toast({ variant: 'destructive', title: 'Location Error', description: 'Geolocation is not supported. Please enter an address manually.' });
    }
  }, [toast]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setFormState('verifying');
    const previewUrl = URL.createObjectURL(file);
    setPhoto({ preview: previewUrl, dataUri: null });

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
      const dataUri = reader.result as string;
      const result = await handleImageVerification(dataUri);

      if (result.success && result.data?.containsGarbage) {
        setPhoto({ preview: previewUrl, dataUri });
        setFormState('verified');
        toast({ title: 'Image Verified', description: 'AI has confirmed this image contains garbage.', className: 'bg-primary text-primary-foreground' });
      } else {
        setFormState('verificationFailed');
        setPhoto({ preview: '', dataUri: null });
        if(fileInputRef.current) fileInputRef.current.value = '';
        toast({
          variant: 'destructive',
          title: 'Verification Failed',
          description: result.error || 'The AI could not confirm garbage in the image. Please try another photo.',
        });
      }
    };
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (formState !== 'verified' || !photo.dataUri || (!location && !address)) {
        if (!location && !address) {
            toast({
              variant: 'destructive',
              title: 'Location Required',
              description: 'Please provide either GPS location or an address.',
            });
        }
        return;
    }
    
    setFormState('submitting');
    await onReportSubmit({
        imageDataUri: photo.dataUri!,
        location: location,
        address: address,
        phone: phone,
    });
    // Reset form
    setPhoto({ preview: '', dataUri: null });
    setAddress('');
    setPhone('');
    if(fileInputRef.current) fileInputRef.current.value = '';
    setFormState('awaitingPhoto');
  };

  const isSubmitDisabled = formState !== 'verified' || (!location && !address);
  const isLoading = formState === 'fetchingLocation' || formState === 'verifying' || formState === 'submitting';

  return (
    <Card className="max-w-lg mx-auto">
      <CardHeader>
        <CardTitle>New Garbage Report</CardTitle>
        <CardDescription>Upload a photo of the garbage. We'll automatically add your location if available, or you can enter an address.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-4">
            <div className="space-y-2">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-medium">GPS Location</h3>
                    {formState === 'fetchingLocation' && <Loader2 className="size-4 animate-spin text-muted-foreground" />}
                    {location && <CheckCircle className="size-4 text-primary" />}
                    {locationError && !location && <XCircle className="size-4 text-destructive" />}
                </div>
                <div className="flex items-center gap-2 text-sm p-3 bg-muted rounded-md text-muted-foreground">
                  <MapPin className="size-4" />
                  <span>
                    {location ? `Lat: ${location.lat.toFixed(4)}, Lng: ${location.lng.toFixed(4)}` : locationError || 'Acquiring location...'}
                  </span>
                </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input 
                id="address" 
                placeholder="e.g. 123 Main St, Anytown, USA"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input 
                  id="phone" 
                  type="tel"
                  placeholder="e.g. (123) 456-7890"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>


          <div className="space-y-2">
            <h3 className="text-sm font-medium">Garbage Photo</h3>
            <div 
              className="relative aspect-video w-full bg-muted rounded-md flex items-center justify-center overflow-hidden border-2 border-dashed"
              onClick={() => fileInputRef.current?.click()}
            >
              {photo.preview ? (
                <Image src={photo.preview} alt="Garbage preview" layout="fill" objectFit="cover" />
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground cursor-pointer">
                  <Camera className="size-8" />
                  <span>Click to upload photo</span>
                </div>
              )}
              {formState === 'verifying' && (
                  <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white">
                      <Loader2 className="size-8 animate-spin" />
                      <p className="mt-2 text-sm">AI is verifying...</p>
                  </div>
              )}
            </div>
            <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitDisabled || isLoading}>
            {formState === 'submitting' && <Loader2 className="mr-2 size-4 animate-spin" />}
            {formState === 'submitting' ? 'Submitting...' : 'Submit Report'}
            <Upload className="ml-2 size-4" />
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
