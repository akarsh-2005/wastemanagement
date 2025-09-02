export type Report = {
  id: string;
  imageURL: string;
  location: {
    lat: number;
    lng: number;
  } | null;
  address?: string;
  phone?: string;
  status: 'Submitted' | 'In Progress' | 'Resolved';
  timestamp: Date;
};
