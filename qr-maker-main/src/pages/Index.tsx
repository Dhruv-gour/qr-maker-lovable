
import React from 'react';
import QRCode from '@/components/QRCode';

const Index = () => {
  return (
    <div className="min-h-screen flex flex-col gradient-bg">
      <main className="flex-1 w-full py-12">
        <div className="container mx-auto px-4">
          <QRCode />
        </div>
      </main>
    </div>
  );
};

export default Index;
