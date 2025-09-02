"use client";

import { Building, Phone, Mail, MapPin } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

const authorities = [
  {
    name: 'City Sanitation Department',
    contactPerson: 'Mr. John Doe',
    phone: '1-800-CLEAN-UP',
    email: 'contact@citysanitation.gov',
    address: '123 Government Plaza, Anytown, USA',
    area: 'City Center, Downtown',
  },
  {
    name: 'County Waste Management',
    contactPerson: 'Ms. Jane Smith',
    phone: '1-888-WASTE-MGNT',
    email: 'jsmith@countywaste.org',
    address: '456 County Services Rd, Anytown, USA',
    area: 'Suburbs, Rural Areas',
  },
  {
    name: 'Environmental Protection Agency - Local Branch',
    contactPerson: 'Mr. Robert Johnson',
    phone: '555-EPA-HELP',
    email: 'r.johnson@epa.local',
    address: '789 Federal Building, Anytown, USA',
    area: 'Hazardous Waste, Industrial Zones',
  },
];

export function AuthorityContacts() {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
       <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight">Authorities</h2>
        <p className="mt-2 text-muted-foreground">Contact information for local waste management authorities.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {authorities.map((authority) => (
          <Card key={authority.name}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="size-5 text-primary" />
                {authority.name}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p className="text-muted-foreground">
                Serving: <span className="font-medium text-foreground">{authority.area}</span>
              </p>
              <div className="border-t pt-3 space-y-3">
                 <div className="flex items-start gap-3">
                    <Phone className="size-4 mt-0.5 text-muted-foreground" />
                    <div className="flex flex-col">
                        <span className="font-medium">{authority.phone}</span>
                        <span className="text-xs text-muted-foreground">{authority.contactPerson}</span>
                    </div>
                </div>
                 <div className="flex items-start gap-3">
                    <Mail className="size-4 mt-0.5 text-muted-foreground" />
                    <a href={`mailto:${authority.email}`} className="hover:underline text-primary">
                        {authority.email}
                    </a>
                </div>
                 <div className="flex items-start gap-3">
                    <MapPin className="size-4 mt-0.5 text-muted-foreground" />
                    <span>{authority.address}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
