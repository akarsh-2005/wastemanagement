"use client";

import { useState, useEffect } from 'react';
import { Header } from '@/components/header';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ReportSubmissionForm } from '@/components/report-submission-form';
import { RequestTracking } from '@/components/request-tracking';
import { AuthorityContacts } from '@/components/authority-contacts';
import type { Report } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { collection, getDocs, onSnapshot, query, orderBy, Timestamp } from 'firebase/firestore';
import { submitReport } from '@/app/actions';

export default function Home() {
  const [reports, setReports] = useState<Report[]>([]);
  const [activeTab, setActiveTab] = useState('submit');
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const q = query(collection(db, "reports"), orderBy("timestamp", "desc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const reportsData: Report[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        reportsData.push({
          id: doc.id,
          ...data,
          timestamp: (data.timestamp as Timestamp).toDate(),
        } as Report);
      });
      setReports(reportsData);
      setLoading(false);
    });
    
    return () => unsubscribe();
  }, []);

  const handleReportSubmit = async (
    report: Omit<Report, 'id' | 'timestamp' | 'status' | 'imageURL'> & {imageDataUri: string}
  ) => {
    const result = await submitReport(report);
    if (result.success) {
      toast({
        title: 'Report Submitted!',
        description: 'Thank you for helping keep our city clean.',
      });
      setActiveTab('track');
    } else {
        toast({
            variant: 'destructive',
            title: 'Submission Failed',
            description: result.error,
        });
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 max-w-lg mx-auto">
            <TabsTrigger value="submit">Submit Report</TabsTrigger>
            <TabsTrigger value="track">Track Requests</TabsTrigger>
            <TabsTrigger value="authorities">Authorities</TabsTrigger>
          </TabsList>
          <TabsContent value="submit" className="mt-6">
            <ReportSubmissionForm onReportSubmit={handleReportSubmit} />
          </TabsContent>
          <TabsContent value="track" className="mt-6">
            <RequestTracking reports={reports} isLoading={loading} />
          </TabsContent>
          <TabsContent value="authorities" className="mt-6">
            <AuthorityContacts />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
