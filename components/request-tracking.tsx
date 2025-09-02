"use client";

import Image from 'next/image';
import { formatDistanceToNow } from 'date-fns';
import { MapPin, CheckCircle, Clock, Send, Phone, Hash } from 'lucide-react';
import type { Report } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Skeleton } from './ui/skeleton';

const statusConfig = {
  Submitted: {
    label: 'Submitted',
    icon: <Send className="size-3" />,
    badgeClass: 'bg-blue-500/20 text-blue-700 dark:bg-blue-500/20 dark:text-blue-400 border-blue-500/30',
  },
  'In Progress': {
    label: 'In Progress',
    icon: <Clock className="size-3" />,
    badgeClass: 'bg-yellow-500/20 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400 border-yellow-500/30',
  },
  Resolved: {
    label: 'Resolved',
    icon: <CheckCircle className="size-3" />,
    badgeClass: 'bg-green-500/20 text-green-700 dark:bg-green-500/20 dark:text-green-400 border-green-500/30',
  },
};

function ReportListItem({ report }: { report: Report }) {
  const config = statusConfig[report.status];

  const getLocationDisplay = () => {
    if (report.address) return report.address;
    if (report.location) return `Lat: ${report.location.lat.toFixed(4)}, Lng: ${report.location.lng.toFixed(4)}`;
    return 'Location not available';
  }

  return (
    <Card className="transition-all hover:shadow-md">
      <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="relative aspect-video rounded-md overflow-hidden bg-muted">
            <Image
                src={report.imageURL}
                alt="Garbage report"
                layout="fill"
                objectFit="cover"
                data-ai-hint="garbage trash"
            />
        </div>
        <div className="sm:col-span-2 space-y-3">
            <div className="flex justify-between items-start gap-2">
                <Badge className={`flex items-center gap-1.5 font-medium ${config.badgeClass}`}>
                    {config.icon}
                    {config.label}
                </Badge>
                <TooltipProvider>
                    <Tooltip>
                    <TooltipTrigger asChild>
                        <span className="text-xs text-muted-foreground flex-shrink-0">
                        {formatDistanceToNow(report.timestamp, { addSuffix: true })}
                        </span>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>{report.timestamp.toLocaleString()}</p>
                    </TooltipContent>
                    </Tooltip>
                </TooltipProvider>
            </div>
            <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm font-mono text-muted-foreground">
                    <Hash className="size-4 flex-shrink-0" />
                    <span className="truncate" title={report.id}>ID: {report.id}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin className="size-4 flex-shrink-0" />
                    <span className="truncate">
                        {getLocationDisplay()}
                    </span>
                </div>
                {report.phone && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Phone className="size-4 flex-shrink-0" />
                        <span className="truncate">{report.phone}</span>
                    </div>
                )}
            </div>
        </div>
      </CardContent>
    </Card>
  );
}

const ReportListSkeleton = () => (
    <div className="space-y-4 max-w-3xl mx-auto">
        {[...Array(3)].map((_, i) => (
            <Card key={i}>
                <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <Skeleton className="aspect-video rounded-md" />
                    <div className="sm:col-span-2 space-y-3">
                        <div className="flex justify-between items-start">
                            <Skeleton className="h-6 w-24 rounded-full" />
                            <Skeleton className="h-4 w-20 rounded-md" />
                        </div>
                        <Skeleton className="h-4 w-full rounded-md" />
                        <Skeleton className="h-4 w-4/5 rounded-md" />
                        <Skeleton className="h-4 w-1/2 rounded-md" />
                    </div>
                </CardContent>
            </Card>
        ))}
    </div>
);


export function RequestTracking({ reports, isLoading }: { reports: Report[], isLoading: boolean }) {
  if (isLoading) {
    return <ReportListSkeleton />;
  }

  if (reports.length === 0) {
    return (
      <div className="text-center py-20 px-4 border-2 border-dashed rounded-lg">
        <h3 className="text-lg font-semibold">No Reports Yet</h3>
        <p className="mt-1 text-muted-foreground">
          Submit your first garbage report to see it here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      {reports.map((report) => (
        <ReportListItem key={report.id} report={report} />
      ))}
    </div>
  );
}
